"use client";

import { useState, useEffect } from 'react';
import { searchUsers } from '@/actions/userActions';
import Link from 'next/link';
import FollowButton from './FollowButton';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim().length > 0) {
        setIsSearching(true);
        searchUsers(query).then((users) => {
          setResults(users);
          setIsSearching(false);
        });
      } else {
        setResults([]);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  return (
    <div className="p-4">
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-gray-500">🔍</span>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for people..."
          className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-full leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-1 focus:ring-twitter-blue focus:border-twitter-blue transition-colors sm:text-sm"
        />
      </div>

      <div>
        {isSearching && <div className="text-center text-gray-500">Searching...</div>}
        
        {!isSearching && query.trim().length > 0 && results.length === 0 && (
          <div className="text-center text-gray-500">No users found matching "{query}"</div>
        )}

        {!isSearching && results.length > 0 && (
          <div className="divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden bg-white">
            {results.map((user) => {
              const isFollowing = user.followers && user.followers.length > 0;
              return (
                <div key={user.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-300 rounded overflow-hidden flex-shrink-0">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${user.name}`} 
                        alt="avatar" 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div>
                      <Link href={`/${user.name}`} className="font-bold text-gray-900 hover:underline block leading-tight">
                        {user.name}
                      </Link>
                      <span className="text-sm text-gray-500">@{user.name.replace(/\s+/g, '').toLowerCase()}</span>
                    </div>
                  </div>
                  <div>
                    <FollowButton targetUserId={user.id} isFollowing={isFollowing} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
