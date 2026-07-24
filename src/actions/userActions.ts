'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function getUserProfile(username: string) {
  const session = await getServerSession(authOptions);
  const currentUserId = session?.user?.id as string | undefined;

  const user = await prisma.user.findUnique({
    where: { name: username },
    include: {
      _count: {
        select: {
          tweets: true,
          followers: true,
          following: true,
        }
      },
      followers: currentUserId ? {
        where: { followerId: currentUserId }
      } : false,
      tweets: {
        where: { parentId: null },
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
        }
      }
    }
  });

  return user;
}

export async function toggleFollow(targetUserId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Must be logged in to follow');
  
  const currentUserId = session.user.id as string;

  if (currentUserId === targetUserId) {
    throw new Error('Cannot follow yourself');
  }

  const existingFollow = await prisma.follows.findUnique({
    where: {
      followerId_followingId: {
        followerId: currentUserId,
        followingId: targetUserId,
      }
    }
  });

  if (existingFollow) {
    await prisma.follows.delete({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: targetUserId,
        }
      }
    });
  } else {
    await prisma.follows.create({
      data: {
        followerId: currentUserId,
        followingId: targetUserId,
      }
    });

    const existingNotif = await prisma.notification.findFirst({
      where: { type: "FOLLOW", userId: targetUserId, actorId: currentUserId }
    });
    if (!existingNotif) {
      await prisma.notification.create({
        data: {
          type: "FOLLOW",
          userId: targetUserId,
          actorId: currentUserId
        }
      });
    }
  }

  revalidatePath('/', 'layout');
}

export async function searchUsers(query: string) {
  if (!query) return [];

  const session = await getServerSession(authOptions);
  const currentUserId = session?.user?.id as string | undefined;

  const users = await prisma.user.findMany({
    where: {
      name: {
        contains: query,
        mode: 'insensitive',
      }
    },
    take: 20,
    include: {
      followers: currentUserId ? {
        where: { followerId: currentUserId }
      } : false,
      _count: {
        select: { followers: true }
      }
    }
  });

  return users;
}
