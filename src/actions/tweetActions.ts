'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createTweet(formData: FormData) {
  const content = formData.get('content') as string;
  
  if (!content || content.trim().length === 0) {
    throw new Error('Tweet cannot be empty');
  }

  if (content.length > 140) {
    throw new Error('Tweet exceeds 140 characters');
  }

  // Since we don't have auth yet, we hardcode the user profile
  // as per the implementation plan.
  await prisma.tweet.create({
    data: {
      author: 'Rishab Tanna',
      handle: 'rishaabkya',
      content: content,
    },
  });

  revalidatePath('/');
}

export async function getTweets() {
  const tweets = await prisma.tweet.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });
  return tweets;
}
