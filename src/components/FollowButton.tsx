"use client";

import { useTransition } from 'react';
import { toggleFollow } from '@/actions/userActions';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function FollowButton({ targetUserId, isFollowing }: { targetUserId: string, isFollowing: boolean }) {
  const [isPending, startTransition] = useTransition();
  const { data: session } = useSession();
  const router = useRouter();

  // @ts-ignore
  if (session?.user?.id === targetUserId) {
    return null; // Can't follow yourself
  }

  const handleFollow = () => {
    if (!session) return alert('You must be logged in to follow users.');
    
    startTransition(async () => {
      await toggleFollow(targetUserId);
      router.refresh();
    });
  };

  return (
    <button 
      onClick={handleFollow}
      disabled={isPending}
      className={`px-4 py-1.5 rounded-full font-bold text-sm transition-colors border ${
        isFollowing 
          ? 'bg-white text-gray-800 border-gray-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200' 
          : 'bg-twitter-blue text-white border-transparent hover:bg-blue-600'
      } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {isFollowing ? (isPending ? 'Updating...' : 'Following') : (isPending ? 'Updating...' : 'Follow')}
    </button>
  );
}
