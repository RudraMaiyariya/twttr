'use client';

import { useState } from 'react';
import { createTweet } from '@/actions/tweetActions';

export default function TweetBox() {
  const [tweet, setTweet] = useState('');
  const [isTweeting, setIsTweeting] = useState(false);
  const maxChars = 140;
  const charsLeft = maxChars - tweet.length;
  const isOverLimit = charsLeft < 0;
  const isEmpty = tweet.trim().length === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOverLimit || isEmpty || isTweeting) return;

    setIsTweeting(true);
    try {
      const formData = new FormData();
      formData.append('content', tweet);
      await createTweet(formData);
      setTweet('');
    } catch (error) {
      console.error('Failed to post tweet:', error);
      alert('Failed to post tweet');
    } finally {
      setIsTweeting(false);
    }
  };

  return (
    <div className="bg-blue-50/50 p-4 rounded-t-lg border-b border-gray-200">
      <h2 className="text-lg font-bold text-gray-800 mb-2">What's happening?</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full border border-gray-300 rounded p-2 resize-none focus:outline-none focus:border-twitter-blue h-20"
          placeholder="Compose new Tweet..."
          value={tweet}
          onChange={(e) => setTweet(e.target.value)}
          disabled={isTweeting}
        />
        <div className="flex justify-between items-center mt-2">
          <span
            className={`text-sm font-bold ${
              isOverLimit ? 'text-red-500' : charsLeft <= 20 ? 'text-red-400' : 'text-gray-400'
            }`}
          >
            {charsLeft}
          </span>
          <button
            type="submit"
            disabled={isOverLimit || isEmpty || isTweeting}
            className={`px-4 py-2 rounded font-bold text-white ${
              isOverLimit || isEmpty || isTweeting
                ? 'bg-twitter-blue/50 cursor-not-allowed'
                : 'bg-twitter-blue hover:bg-twitter-blue-hover cursor-pointer'
            } transition-colors`}
          >
            {isTweeting ? 'Tweeting...' : 'Tweet'}
          </button>
        </div>
      </form>
    </div>
  );
}
