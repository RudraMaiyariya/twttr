'use client';

import { useState } from 'react';

export default function TweetBox() {
  const [tweet, setTweet] = useState('');
  const maxChars = 140;
  const charsLeft = maxChars - tweet.length;
  const isOverLimit = charsLeft < 0;
  const isEmpty = tweet.trim().length === 0;

  return (
    <div className="bg-blue-50/50 p-4 rounded-t-lg border-b border-gray-200">
      <h2 className="text-lg font-bold text-gray-800 mb-2">What's happening?</h2>
      <textarea
        className="w-full border border-gray-300 rounded p-2 resize-none focus:outline-none focus:border-twitter-blue h-20"
        placeholder="Compose new Tweet..."
        value={tweet}
        onChange={(e) => setTweet(e.target.value)}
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
          disabled={isOverLimit || isEmpty}
          className={`px-4 py-2 rounded font-bold text-white ${
            isOverLimit || isEmpty
              ? 'bg-twitter-blue/50 cursor-not-allowed'
              : 'bg-twitter-blue hover:bg-twitter-blue-hover cursor-pointer'
          } transition-colors`}
        >
          Tweet
        </button>
      </div>
    </div>
  );
}
