"use client";

import { useState, useTransition } from 'react';
import { toggleFollow } from '@/actions/userActions';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function FollowButton({ targetUserId, isFollowing: initialIsFollowing }: { targetUserId: string, isFollowing: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const { data: session } = useSession();
  const router = useRouter();

  if (session?.user?.id === targetUserId) {
    return null; // Can't follow yourself
  }

  const handleFollow = () => {
    if (!session) return toast.error('You must be logged in to follow users.');
    
    // Optimistic update
    const newFollowingState = !isFollowing;
    setIsFollowing(newFollowingState);
    toast.success(newFollowingState ? 'Followed user' : 'Unfollowed user');
    
    startTransition(async () => {
      try {
        await toggleFollow(targetUserId);
        router.refresh();
      } catch (err) {
        // Revert on error
        setIsFollowing(!newFollowingState);
        toast.error('Failed to update follow status');
      }
    });
  };

  return (
    <button 
      onClick={handleFollow}
      disabled={isPending}
      className={`px-4 py-1.5 rounded-full font-bold text-[15px] transition-colors border min-w-[105px] ${
        isFollowing 
          ? 'bg-card-bg text-text-primary border-border-color hover:bg-error-bg/10 hover:text-error-text hover:border-error-border' 
          : 'bg-text-primary text-card-bg border-transparent hover:bg-text-secondary'
      } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {isFollowing ? (isPending ? 'Updating' : 'Following') : (isPending ? 'Updating' : 'Follow')}
    </button>
  );
}
