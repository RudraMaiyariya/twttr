'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function createTweet(formData: FormData, parentId?: number) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    throw new Error('You must be logged in to tweet');
  }

  const content = formData.get('content') as string;
  const isLateNight = formData.get('isLateNight') === 'true';
  
  if (!content || content.trim().length === 0) {
    throw new Error('Tweet cannot be empty');
  }

  if (content.length > 140) {
    throw new Error('Tweet exceeds 140 characters');
  }

  const userId = session.user.id as string;
  
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  if (user.isBanned) {
    throw new Error('Your account has been suspended by an administrator.');
  }

  // Rate Limiting Check
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentTweetsCount = await prisma.tweet.count({
    where: {
      authorId: userId,
      createdAt: { gte: oneDayAgo }
    }
  });

  if (recentTweetsCount >= user.tweetLimit) {
    throw new Error(`Daily tweet limit of ${user.tweetLimit} reached. Please try again tomorrow.`);
  }
  
  const newTweet = await prisma.tweet.create({
    data: {
      content: content,
      authorId: userId,
      parentId: parentId || null,
      isLateNight,
      expiresAt: isLateNight ? new Date(Date.now() + 6 * 60 * 60 * 1000) : null,
    },
  });

  if (parentId) {
    const parentTweet = await prisma.tweet.findUnique({ where: { id: parentId } });
    if (parentTweet && parentTweet.authorId !== userId) {
      await prisma.notification.create({
        data: {
          type: "REPLY",
          userId: parentTweet.authorId,
          actorId: userId,
          tweetId: newTweet.id
        }
      });
    }
  }

  revalidatePath('/');
  if (parentId) {
    revalidatePath(`/tweet/${parentId}`);
  }
}

export async function getTweets() {
  const session = await getServerSession(authOptions);
  const currentUserId = session?.user?.id as string | undefined;

  let whereClause: any = { parentId: null };

  if (currentUserId) {
    // Get list of user IDs the current user is following
    const following = await prisma.follows.findMany({
      where: { followerId: currentUserId },
      select: { followingId: true },
    });

    const followingIds = following.map(f => f.followingId);
    // Include their own tweets in their feed too
    followingIds.push(currentUserId);

    whereClause = {
      parentId: null,
      authorId: { in: followingIds },
    };
  }

  const tweets = await prisma.tweet.findMany({
    where: whereClause,
    orderBy: {
      createdAt: 'desc',
    },
    take: 50,
    include: {
      author: true,
      _count: {
        select: { likes: true, replies: true, retweets: true },
      },
      likes: currentUserId ? {
        where: {
          userId: currentUserId,
        },
      } : false,
      originalTweet: {
        include: {
          author: true,
          _count: {
            select: { likes: true, replies: true, retweets: true },
          },
          likes: currentUserId ? {
            where: { userId: currentUserId }
          } : false,
          retweets: currentUserId ? {
            where: { authorId: currentUserId }
          } : false,
        }
      },
      retweets: currentUserId ? {
        where: { authorId: currentUserId }
      } : false,
    },
  });
  
  return tweets;
}

export async function getTweetById(id: number) {
  const session = await getServerSession(authOptions);
  const currentUserId = session?.user?.id as string | undefined;

  return await prisma.tweet.findUnique({
    where: { id },
    include: {
      author: true,
      _count: {
        select: { likes: true, replies: true, retweets: true },
      },
      likes: currentUserId ? {
        where: { userId: currentUserId },
      } : false,
      retweets: currentUserId ? {
        where: { authorId: currentUserId },
      } : false,
      originalTweet: {
        include: {
          author: true,
          _count: {
            select: { likes: true, replies: true, retweets: true },
          },
          likes: currentUserId ? {
            where: { userId: currentUserId }
          } : false,
          retweets: currentUserId ? {
            where: { authorId: currentUserId }
          } : false,
        }
      },
      replies: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          author: true,
          _count: {
            select: { likes: true, replies: true, retweets: true },
          },
          likes: currentUserId ? {
            where: { userId: currentUserId },
          } : false,
          retweets: currentUserId ? {
            where: { authorId: currentUserId }
          } : false,
        }
      }
    },
  });
}

export async function toggleLike(tweetId: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Must be logged in');
  
  const userId = session.user.id as string;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.isBanned) {
    throw new Error('Your account is suspended.');
  }

  const existingLike = await prisma.like.findUnique({
    where: {
      userId_tweetId: {
        userId,
        tweetId,
      }
    }
  });

  if (existingLike) {
    await prisma.like.delete({
      where: {
        userId_tweetId: {
          userId,
          tweetId,
        }
      }
    });
  } else {
    await prisma.like.create({
      data: {
        userId,
        tweetId,
      }
    });

    const tweet = await prisma.tweet.findUnique({ where: { id: tweetId } });
    if (tweet && tweet.authorId !== userId) {
      // Don't create duplicate notifications
      const existingNotif = await prisma.notification.findFirst({
        where: { type: "LIKE", userId: tweet.authorId, actorId: userId, tweetId }
      });
      if (!existingNotif) {
        await prisma.notification.create({
          data: {
            type: "LIKE",
            userId: tweet.authorId,
            actorId: userId,
            tweetId
          }
        });
      }
    }
  }

  revalidatePath('/', 'layout');
}

export async function toggleRetweet(originalTweetId: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Must be logged in');
  
  const userId = session.user.id as string;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.isBanned) {
    throw new Error('Your account is suspended.');
  }

  // Check if they already retweeted this
  const existingRetweet = await prisma.tweet.findFirst({
    where: {
      authorId: userId,
      originalTweetId: originalTweetId
    }
  });

  if (existingRetweet) {
    // Un-retweet
    await prisma.tweet.delete({
      where: { id: existingRetweet.id }
    });
  } else {
    // Retweet
    const newTweet = await prisma.tweet.create({
      data: {
        content: '',
        authorId: userId,
        originalTweetId: originalTweetId
      }
    });

    const origTweet = await prisma.tweet.findUnique({ where: { id: originalTweetId } });
    if (origTweet && origTweet.authorId !== userId) {
      const existingNotif = await prisma.notification.findFirst({
        where: { type: "RETWEET", userId: origTweet.authorId, actorId: userId, tweetId: newTweet.id }
      });
      if (!existingNotif) {
        await prisma.notification.create({
          data: {
            type: "RETWEET",
            userId: origTweet.authorId,
            actorId: userId,
            tweetId: newTweet.id
          }
        });
      }
    }
  }

  revalidatePath('/', 'layout');
}
