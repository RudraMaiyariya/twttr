'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

// Helper to check if current user is admin
async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Not logged in');
  
  const userId = session.user.id as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user?.isAdmin) {
    throw new Error('Not authorized');
  }
}

export async function deleteUser(userId: string) {
  await checkAdmin();
  
  await prisma.user.delete({
    where: { id: userId }
  });
  
  revalidatePath('/admin');
  revalidatePath('/', 'layout');
}

export async function deleteTweet(tweetId: number) {
  await checkAdmin();
  
  await prisma.tweet.delete({
    where: { id: tweetId }
  });
  
  revalidatePath('/admin');
  revalidatePath('/', 'layout');
}

export async function getAllUsers() {
  await checkAdmin();
  
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      _count: {
        select: { tweets: true }
      }
    }
  });
}

export async function getAllTweets() {
  await checkAdmin();
  
  return prisma.tweet.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      author: true
    }
  });
}

export async function toggleBanUser(userId: string, currentBanStatus: boolean) {
  await checkAdmin();
  
  await prisma.user.update({
    where: { id: userId },
    data: { isBanned: !currentBanStatus }
  });
  
  revalidatePath('/admin');
}

export async function updateUserTweetLimit(userId: string, limit: number) {
  await checkAdmin();
  
  if (limit < 0) throw new Error('Limit cannot be negative');

  await prisma.user.update({
    where: { id: userId },
    data: { tweetLimit: limit }
  });
  
  revalidatePath('/admin');
}
