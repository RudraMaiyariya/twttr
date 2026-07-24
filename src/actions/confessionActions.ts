'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function createConfession(formData: FormData) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    throw new Error('You must be logged in to confess');
  }

  const content = formData.get('content') as string;
  
  if (!content || content.trim().length === 0) {
    throw new Error('Confession cannot be empty');
  }

  const userId = session.user.id as string;
  
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.isBanned) {
    throw new Error('Your account has been suspended.');
  }

  await prisma.confession.create({
    data: {
      content: content,
      authorId: userId,
    },
  });

  revalidatePath('/confessions');
}

export async function getConfessions() {
  const session = await getServerSession(authOptions);
  const currentUserId = session?.user?.id as string | undefined;

  let isAdmin = false;
  if (currentUserId) {
    const user = await prisma.user.findUnique({ where: { id: currentUserId } });
    isAdmin = user?.isAdmin || false;
  }

  // Admin gets authors, regular users get anonymized data (by omitting include: {author: true})
  // Wait, Prisma returns author object only if included.
  const confessions = await prisma.confession.findMany({
    orderBy: {
      createdAt: 'desc',
    },
    include: isAdmin ? { author: true } : undefined,
  });
  
  return confessions;
}

export async function deleteConfession(id: string) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const userId = session.user.id as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user?.isAdmin) {
    throw new Error('Only admins can delete confessions');
  }

  await prisma.confession.delete({
    where: { id }
  });

  revalidatePath('/admin');
  revalidatePath('/confessions');
}
