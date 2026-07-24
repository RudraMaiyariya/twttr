'use client';

import { useState, useRef } from 'react';
import { createTweet } from '@/actions/tweetActions';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import { Image as ImageIcon } from 'lucide-react';
import { useSWRConfig } from 'swr';
import Image from 'next/image';

export default function TweetBox({ parentId }: { parentId?: number }) {
  const { mutate } = useSWRConfig();
  const { data: session } = useSession();
  const [tweet, setTweet] = useState('');
  const [isTweeting, setIsTweeting] = useState(false);
  const [isLateNight, setIsLateNight] = useState(false);
  const maxChars = 140;
  const charsLeft = maxChars - tweet.length;
  const isOverLimit = charsLeft < 0;
  const isEmpty = tweet.trim().length === 0;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isOverLimit || isEmpty || isTweeting || !session?.user) return;

    setIsTweeting(true);
    const loadingToast = toast.loading('Posting tweet...');
    
    try {
      const formData = new FormData();
      formData.append('content', tweet);
      if (isLateNight) formData.append('isLateNight', 'true');
      await createTweet(formData, parentId);
      
      // Tell SWR to re-fetch the tweets API
      if (!parentId) {
        mutate(
          (key: any) => typeof key === 'string' && key.startsWith('/api/tweets'),
          undefined,
          { revalidate: true }
        );
      }

      setTweet('');
      toast.success('Your tweet was sent.', { id: loadingToast });
    } catch (error) {
      console.error('Failed to post tweet:', error);
      toast.error('Failed to post tweet', { id: loadingToast });
    } finally {
      setIsTweeting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  if (!session?.user) {
    return (
      <div className="bg-card-bg-secondary p-8 rounded-t-lg border-b border-border-color text-center">
        <h2 className="text-xl font-bold text-text-primary mb-2">Join the conversation</h2>
        <p className="text-text-secondary mb-4">You must be logged in to post a tweet.</p>
      </div>
    );
  }

  return (
    <div className="bg-card-bg p-4 border-b border-border-color">
      <div className="flex gap-4">
        <div className="w-12 h-12 bg-text-muted rounded-full overflow-hidden flex-shrink-0 relative">
          <Image 
            src={session.user.image || `https://ui-avatars.com/api/?name=${session.user.name}`} 
            alt="avatar"
            fill
            className="object-cover" 
          />
        </div>
        <div className="flex-1">
          <form onSubmit={handleSubmit}>
            <textarea
              className="w-full resize-none focus:outline-none bg-transparent text-text-primary placeholder-text-secondary text-xl min-h-[60px] pt-3"
              placeholder={parentId ? "Post your reply!" : "What is happening?!"}
              value={tweet}
              onChange={(e) => {
                setTweet(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
              }}
              onKeyDown={handleKeyDown}
              disabled={isTweeting}
              maxLength={280} // Let them type past 140 to see the error state, cap at 280
            />
            
            <div className="border-t border-border-color-light mt-2 pt-3 flex justify-between items-center">
              <div className="flex items-center gap-1 text-twitter-blue">
                <button type="button" onClick={() => toast.error('Media upload coming soon!')} className="p-2 hover:bg-twitter-blue/10 rounded-full transition-colors cursor-pointer" title="Media">
                  <ImageIcon size={20} />
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsLateNight(!isLateNight)} 
                  className={`p-2 rounded-full transition-colors cursor-pointer flex items-center gap-1 ${isLateNight ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-twitter-blue/10 text-text-secondary'}`} 
                  title="Late Night Mode (Disappears at Sunrise)"
                >
                  <span className="text-xl">🌙</span>
                  {isLateNight && <span className="text-xs font-bold">Late Night</span>}
                </button>
              </div>

              <div className="flex items-center gap-4">
                {tweet.length > 0 && (
                  <span
                    className={`text-[13px] font-medium ${
                      isOverLimit ? 'text-error-text' : charsLeft <= 20 ? 'text-accent-yellow' : 'text-text-secondary'
                    }`}
                  >
                    {charsLeft}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isOverLimit || isEmpty || isTweeting}
                  className={`px-5 py-2 rounded-full font-bold text-[15px] text-white ${
                    isOverLimit || isEmpty || isTweeting
                      ? 'bg-twitter-blue/50 cursor-not-allowed'
                      : 'bg-twitter-blue hover:bg-twitter-blue-hover cursor-pointer'
                  } transition-colors`}
                >
                  {parentId ? 'Reply' : 'Post'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
