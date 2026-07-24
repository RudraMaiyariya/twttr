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
          <span className="text-text-secondary">🔍</span>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for people..."
          className="block w-full pl-10 pr-3 py-3 border border-input-border rounded-full leading-5 bg-input-bg placeholder-text-muted text-text-primary focus:outline-none focus:bg-input-focus-bg focus:ring-1 focus:ring-twitter-blue focus:border-twitter-blue transition-colors sm:text-sm"
        />
      </div>

      <div>
        {isSearching && <div className="text-center text-text-secondary">Searching...</div>}
        
        {!isSearching && query.trim().length > 0 && results.length === 0 && (
          <div className="text-center text-text-secondary">No users found matching &quot;{query}&quot;</div>
        )}

        {!isSearching && results.length > 0 && (
          <div className="divide-y divide-border-color border border-border-color rounded-lg overflow-hidden bg-card-bg">
            {results.map((user) => {
              const isFollowing = user.followers && user.followers.length > 0;
              return (
                <div key={user.id} className="p-4 flex items-center justify-between hover:bg-card-bg-hover transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-text-muted rounded overflow-hidden flex-shrink-0">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${user.name}`} 
                        alt="avatar" 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div>
                      <Link href={`/${user.name}`} className="font-bold text-text-primary hover:underline block leading-tight">
                        {user.name}
                      </Link>
                      <span className="text-sm text-text-secondary">@{user.name.replace(/\s+/g, '').toLowerCase()}</span>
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
