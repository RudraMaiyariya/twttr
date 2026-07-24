"use client";

import { useTransition, useState } from 'react';
import { toggleLike, toggleRetweet } from '@/actions/tweetActions';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { MessageCircle, Repeat2, Heart, Share } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';

export default function Tweet({
  id,
  author,
  handle,
  time,
  content,
  avatar,
  retweetedBy,
  likesCount = 0,
  repliesCount = 0,
  retweetsCount = 0,
  hasLiked = false,
  hasRetweeted = false,
}: {
  id: number;
  author: string;
  handle: string;
  time: string;
  content: string;
  avatar?: string | null;
  retweetedBy?: string;
  likesCount?: number;
  repliesCount?: number;
  retweetsCount?: number;
  hasLiked?: boolean;
  hasRetweeted?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [localLiked, setLocalLiked] = useState(hasLiked);
  const [localLikesCount, setLocalLikesCount] = useState(likesCount);
  const [localRetweeted, setLocalRetweeted] = useState(hasRetweeted);
  const [localRetweetsCount, setLocalRetweetsCount] = useState(retweetsCount);
  
  const { data: session } = useSession();
  const router = useRouter();

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) return toast.error("You must be logged in to like a tweet.");
    
    // Optimistic UI
    setLocalLiked(!localLiked);
    setLocalLikesCount(prev => localLiked ? prev - 1 : prev + 1);

    startTransition(() => {
      toggleLike(id);
    });
  };

  const handleRetweet = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) return toast.error("You must be logged in to retweet.");
    
    // Optimistic UI
    setLocalRetweeted(!localRetweeted);
    setLocalRetweetsCount(prev => localRetweeted ? prev - 1 : prev + 1);

    startTransition(() => {
      toggleRetweet(id);
    });
  };

  const handleTweetClick = () => {
    router.push(`/tweet/${id}`);
  };

  return (
    <div onClick={handleTweetClick} className="block w-full text-left p-4 pb-3 border-b border-border-color hover:bg-card-bg-hover cursor-pointer transition-colors">
      {retweetedBy && (
        <div className="flex items-center gap-2 text-sm font-bold text-text-secondary mb-1 ml-10">
          <Repeat2 size={16} />
          {retweetedBy} Retweeted
        </div>
      )}
      <div className="flex gap-3">
        {avatar ? (
          <Link
            href={`/${handle}`}
            className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 relative block mt-1"
            onClick={(e) => e.stopPropagation()}
          >
            <Image 
              src={avatar} 
              alt={author}
              fill
              className="object-cover" 
            />
          </Link>
        ) : (
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 mt-1 bg-twitter-blue/20"></div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-1 mb-0.5 truncate">
            <Link href={`/${handle}`} onClick={(e) => e.stopPropagation()} className="font-bold text-text-primary hover:underline truncate max-w-[50%]">
              {author}
            </Link>
            <span className="text-[15px] text-text-secondary truncate">@{handle}</span>
            <span className="text-[15px] text-text-secondary px-1">·</span>
            <span className="text-[15px] text-text-secondary whitespace-nowrap">{time}</span>
          </div>
          
          <p className="text-text-primary text-[15px] leading-normal mb-3 whitespace-pre-wrap">{content}</p>
          
          <div className="flex justify-between max-w-[400px] text-text-secondary pr-4">
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                router.push(`/tweet/${id}`);
              }}
              className="flex items-center gap-2 hover:text-twitter-blue transition-colors group"
            >
              <div className="p-2 rounded-full group-hover:bg-twitter-blue/10 transition-colors">
                <MessageCircle size={18} />
              </div>
              <span className="text-sm">{repliesCount > 0 ? repliesCount : ''}</span>
            </button>

            <button 
              onClick={handleRetweet}
              disabled={isPending}
              className={`flex items-center gap-2 transition-colors group ${localRetweeted ? 'text-accent-green' : 'hover:text-accent-green'}`}
            >
              <div className={`p-2 rounded-full transition-colors ${localRetweeted ? 'bg-accent-green/10' : 'group-hover:bg-accent-green/10'}`}>
                <Repeat2 size={18} />
              </div>
              <span className="text-sm">{localRetweetsCount > 0 ? localRetweetsCount : ''}</span>
            </button>

            <button 
              onClick={handleLike}
              disabled={isPending}
              className={`flex items-center gap-2 transition-colors group ${localLiked ? 'text-accent-red' : 'hover:text-accent-red'}`}
            >
              <div className={`p-2 rounded-full transition-colors ${localLiked ? 'bg-accent-red/10' : 'group-hover:bg-accent-red/10'}`}>
                <Heart size={18} fill={localLiked ? "currentColor" : "none"} />
              </div>
              <span className="text-sm">{localLikesCount > 0 ? localLikesCount : ''}</span>
            </button>
            
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigator.clipboard.writeText(`${window.location.origin}/tweet/${id}`);
                toast.success('Link copied to clipboard');
              }}
              className="flex items-center gap-2 hover:text-twitter-blue transition-colors group"
            >
              <div className="p-2 rounded-full group-hover:bg-twitter-blue/10 transition-colors">
                <Share size={18} />
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
