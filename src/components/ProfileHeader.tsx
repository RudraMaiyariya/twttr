"use client";

import { useState } from 'react';
import FollowButton from './FollowButton';
import EditProfileModal from './EditProfileModal';

interface ProfileHeaderProps {
  user: any;
  isOwnProfile: boolean;
  isFollowing: boolean;
}

export default function ProfileHeader({ user, isOwnProfile, isFollowing }: ProfileHeaderProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const defaultAvatar = `https://ui-avatars.com/api/?name=${user.name}&size=128`;
  const avatarImage = user.image || defaultAvatar;

  return (
    <div className="border-b border-gray-200">
      <div 
        className="h-32 bg-twitter-blue relative bg-cover bg-center" 
        style={user.coverImage ? { backgroundImage: `url(${user.coverImage})` } : {}}
      ></div>
      <div className="px-4 pb-4 bg-white relative">
        <div className="flex justify-between items-end mb-2">
          <div className="w-24 h-24 bg-gray-300 border-4 border-white rounded -mt-12 overflow-hidden shadow-sm relative z-10 bg-white">
            <img 
              src={avatarImage} 
              alt={`${user.name}'s avatar`} 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="pt-2">
            {isOwnProfile ? (
              <button 
                onClick={() => setIsEditModalOpen(true)}
                className="bg-white hover:bg-gray-100 text-gray-900 border border-gray-300 font-bold py-1.5 px-4 rounded-full text-sm transition-colors"
              >
                Edit profile
              </button>
            ) : (
              <FollowButton targetUserId={user.id} isFollowing={isFollowing} />
            )}
          </div>
        </div>
        
        <h1 className="font-bold text-gray-900 text-xl leading-tight">{user.name}</h1>
        <p className="text-gray-500 text-sm mb-3">@{user.name.replace(/\s+/g, '').toLowerCase()}</p>
        
        {user.bio && (
          <p className="text-gray-900 text-sm mb-3 whitespace-pre-wrap">{user.bio}</p>
        )}
        
        <div className="flex gap-6 text-sm">
          <div className="flex items-center gap-1 cursor-pointer">
            <strong className="text-gray-900">{user._count.tweets}</strong>
            <span className="text-gray-500 hover:text-twitter-blue">Tweets</span>
          </div>
          <div className="flex items-center gap-1 cursor-pointer">
            <strong className="text-gray-900">{user._count.following}</strong>
            <span className="text-gray-500 hover:text-twitter-blue">Following</span>
          </div>
          <div className="flex items-center gap-1 cursor-pointer">
            <strong className="text-gray-900">{user._count.followers}</strong>
            <span className="text-gray-500 hover:text-twitter-blue">Followers</span>
          </div>
        </div>
      </div>

      {isEditModalOpen && (
        <EditProfileModal user={user} onClose={() => setIsEditModalOpen(false)} />
      )}
    </div>
  );
}
