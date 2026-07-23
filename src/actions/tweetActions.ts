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
  
  if (!content || content.trim().length === 0) {
    throw new Error('Tweet cannot be empty');
  }

  if (content.length > 140) {
    throw new Error('Tweet exceeds 140 characters');
  }

  // @ts-ignore
  const userId = session.user.id as string;

  await prisma.tweet.create({
    data: {
      content: content,
      authorId: userId,
      parentId: parentId || null,
    },
  });

  revalidatePath('/');
  if (parentId) {
    revalidatePath(`/tweet/${parentId}`);
  }
}

export async function getTweets() {
  const session = await getServerSession(authOptions);
  // @ts-ignore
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
    include: {
      author: true,
      _count: {
        select: { likes: true, replies: true },
      },
      likes: currentUserId ? {
        where: {
          userId: currentUserId,
        },
      } : false,
    },
  });
  
  return tweets;
}

export async function getTweetById(id: number) {
  const session = await getServerSession(authOptions);
  // @ts-ignore
  const currentUserId = session?.user?.id as string | undefined;

  return await prisma.tweet.findUnique({
    where: { id },
    include: {
      author: true,
      _count: {
        select: { likes: true, replies: true },
      },
      likes: currentUserId ? {
        where: { userId: currentUserId },
      } : false,
      replies: {
        orderBy: { createdAt: 'desc' },
        include: {
          author: true,
          _count: {
            select: { likes: true, replies: true },
          },
          likes: currentUserId ? {
            where: { userId: currentUserId },
          } : false,
        }
      }
    },
  });
}

export async function toggleLike(tweetId: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Must be logged in');
  
  // @ts-ignore
  const userId = session.user.id as string;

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
  }

  revalidatePath('/');
  revalidatePath(`/tweet/${tweetId}`);
}
