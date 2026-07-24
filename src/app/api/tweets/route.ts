import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const currentUserId = session?.user?.id as string | undefined;

    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor');
    const limit = 10;

    let whereClause: any = { parentId: null };

    if (currentUserId) {
      // Get list of user IDs the current user is following
      const following = await prisma.follows.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      });

      const followingIds = following.map(f => f.followingId);
      // Include their own tweets
      followingIds.push(currentUserId);

      whereClause = {
        parentId: null,
        authorId: { in: followingIds },
      };
    }

    // Filter out expired late night tweets
    whereClause = {
      ...whereClause,
      OR: [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ]
    };

    const tweets = await prisma.tweet.findMany({
      where: whereClause,
      take: limit + 1, // Fetch one extra to see if there is a next page
      cursor: cursor ? { id: parseInt(cursor) } : undefined,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        author: true,
        _count: {
          select: { likes: true, replies: true, retweets: true },
        },
        likes: currentUserId ? {
          where: { userId: currentUserId },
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

    let nextCursor: number | null = null;
    if (tweets.length > limit) {
      const nextItem = tweets.pop(); // Remove the extra item
      nextCursor = nextItem!.id;
    }

    return NextResponse.json({
      tweets,
      nextCursor,
    });
  } catch (error) {
    console.error('Error fetching tweets:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
