'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function getChats() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return [];
  const currentUserId = session.user.id as string;

  const chats = await prisma.chat.findMany({
    where: {
      members: {
        some: { userId: currentUserId }
      }
    },
    include: {
      members: {
        include: { user: true }
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Attach the currentUserId so client components can use it
  return chats.map(chat => ({
    ...chat,
    _currentUserId: currentUserId,
  }));
}

export async function getChatById(chatId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const currentUserId = session.user.id as string;

  const chat = await prisma.chat.findUnique({
    where: { id: chatId },
    include: {
      members: {
        include: { user: true }
      },
      messages: {
        include: { sender: true },
        orderBy: { createdAt: 'asc' }
      }
    }
  });

  // Verify the user is a member
  if (!chat || !chat.members.some(m => m.userId === currentUserId)) {
    return null;
  }

  return {
    ...chat,
    _currentUserId: currentUserId,
  };
}

export async function createChat(userIds: string[], name?: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Must be logged in');
  const currentUserId = session.user.id as string;

  // Add current user to the members list if not present
  const allUserIds = Array.from(new Set([...userIds, currentUserId]));
  
  if (allUserIds.length < 2) throw new Error('Need at least 2 people to chat');

  const isGroup = allUserIds.length > 2;

  // Check if a 1-on-1 chat already exists between these 2 users
  if (!isGroup) {
    const existingChat = await prisma.chat.findFirst({
      where: {
        isGroup: false,
        AND: [
          { members: { some: { userId: allUserIds[0] } } },
          { members: { some: { userId: allUserIds[1] } } }
        ]
      }
    });

    if (existingChat) {
      return existingChat.id;
    }
  }

  const chat = await prisma.chat.create({
    data: {
      name: isGroup ? name || 'New Group Chat' : null,
      isGroup,
      members: {
        create: allUserIds.map(id => ({ userId: id }))
      }
    }
  });

  revalidatePath('/', 'layout');
  return chat.id;
}

export async function sendMessage(chatId: string, content: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Must be logged in');
  const currentUserId = session.user.id as string;

  // Ensure user is in chat
  const chatMember = await prisma.chatMember.findUnique({
    where: {
      userId_chatId: {
        userId: currentUserId,
        chatId
      }
    },
    include: {
      user: true
    }
  });

  if (!chatMember) {
    throw new Error('Not a member of this chat');
  }

  if (chatMember.user.isBanned) {
    throw new Error('Your account is suspended.');
  }

  await prisma.message.create({
    data: {
      content,
      senderId: currentUserId,
      chatId
    }
  });

  revalidatePath(`/messages/${chatId}`);
  revalidatePath('/messages');
}
