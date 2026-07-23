'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function getNotifications() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return [];
  // @ts-ignore
  const currentUserId = session.user.id as string;

  const notifications = await prisma.notification.findMany({
    where: { userId: currentUserId },
    include: {
      actor: true,
      tweet: true
    },
    orderBy: { createdAt: 'desc' }
  });

  return notifications;
}

export async function getUnreadNotificationsCount() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return 0;
  // @ts-ignore
  const currentUserId = session.user.id as string;

  const count = await prisma.notification.count({
    where: {
      userId: currentUserId,
      read: false
    }
  });

  return count;
}

export async function markNotificationsAsRead() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return;
  // @ts-ignore
  const currentUserId = session.user.id as string;

  await prisma.notification.updateMany({
    where: {
      userId: currentUserId,
      read: false
    },
    data: {
      read: true
    }
  });

  revalidatePath('/notifications');
}
