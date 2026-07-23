'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function updateProfile(data: { bio?: string, image?: string, coverImage?: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Must be logged in');
  
  // @ts-ignore
  const currentUserId = session.user.id as string;

  await prisma.user.update({
    where: { id: currentUserId },
    data: {
      bio: data.bio || null,
      image: data.image || null,
      coverImage: data.coverImage || null,
    }
  });

  revalidatePath('/', 'layout');
}
