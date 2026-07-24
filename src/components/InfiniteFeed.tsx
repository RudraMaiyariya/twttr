'use client';

import React, { useEffect } from 'react';
import useSWRInfinite from 'swr/infinite';
import { useInView } from 'react-intersection-observer';
import Tweet from '@/components/Tweet';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function InfiniteFeed() {
  const { ref, inView } = useInView();

  const getKey = (pageIndex: number, previousPageData: any) => {
    // Reached the end
    if (previousPageData && !previousPageData.nextCursor) return null;
    
    // First page, we don't have previousPageData
    if (pageIndex === 0) return `/api/tweets`;

    // Add the cursor to the API endpoint
    return `/api/tweets?cursor=${previousPageData.nextCursor}`;
  };

  const { data, size, setSize, isValidating } = useSWRInfinite(getKey, fetcher, {
    revalidateOnFocus: false,
    revalidateFirstPage: false,
  });

  const tweets = data ? data.flatMap(page => page.tweets || []) : [];
  const isLoadingInitialData = !data && isValidating;
  const isLoadingMore = isLoadingInitialData || (size > 0 && data && typeof data[size - 1] === "undefined");
  const isEmpty = data?.[0]?.tweets?.length === 0 || false;
  const isReachingEnd = isEmpty || (data && (data[data.length - 1]?.tweets?.length || 0) < 10);

  useEffect(() => {
    if (inView && !isReachingEnd && !isValidating) {
      setSize(size + 1);
    }
  }, [inView, isReachingEnd, setSize, size, isValidating]);

  if (isLoadingInitialData) {
    return (
      <div className="divide-y divide-border-color">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-4 border-b border-border-color animate-pulse flex space-x-4">
            <div className="rounded-full bg-border-color h-12 w-12"></div>
            <div className="flex-1 space-y-4 py-1">
              <div className="h-4 bg-border-color rounded w-3/4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-border-color rounded"></div>
                <div className="h-4 bg-border-color rounded w-5/6"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="p-8 text-center text-text-secondary">
        No tweets yet. Be the first to post!
      </div>
    );
  }

  return (
    <div className="divide-y divide-border-color">
      {tweets.map((tweet: any) => {
        const displayTweet = tweet.originalTweet || tweet;
        const retweetedBy = tweet.originalTweet ? tweet.author.name : undefined;

        return (
          <Tweet
            key={tweet.id}
            id={displayTweet.id}
            author={displayTweet.author?.name || 'Unknown User'}
            handle={displayTweet.author?.name ? displayTweet.author.name.replace(/\s+/g, '').toLowerCase() : 'unknown'}
            avatar={displayTweet.author?.image || `https://ui-avatars.com/api/?name=${displayTweet.author?.name || 'Unknown'}`}
            time={new Date(displayTweet.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            content={displayTweet.content}
            retweetedBy={retweetedBy}
            likesCount={displayTweet._count.likes}
            repliesCount={displayTweet._count.replies}
            retweetsCount={displayTweet._count.retweets}
            hasLiked={displayTweet.likes?.length > 0}
            hasRetweeted={displayTweet.retweets?.length > 0}
          />
        );
      })}
      
      {!isReachingEnd && (
        <div ref={ref} className="p-4 flex justify-center text-text-secondary">
          {isValidating ? (
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-color"></div>
          ) : (
            <span>Scroll for more</span>
          )}
        </div>
      )}

      {isReachingEnd && tweets.length > 0 && (
        <div className="p-6 text-center text-text-secondary text-sm">
          You caught up! No more tweets.
        </div>
      )}
    </div>
  );
}
