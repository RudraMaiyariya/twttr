"use client";

import { useState, useTransition } from 'react';
import { updateProfile } from '@/actions/profileActions';

interface EditProfileModalProps {
  user: {
    bio?: string | null;
    image?: string | null;
    coverImage?: string | null;
  };
  onClose: () => void;
}

export default function EditProfileModal({ user, onClose }: EditProfileModalProps) {
  const [bio, setBio] = useState(user.bio || '');
  const [image, setImage] = useState(user.image || '');
  const [coverImage, setCoverImage] = useState(user.coverImage || '');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await updateProfile({ bio, image, coverImage });
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-[600px] flex flex-col overflow-hidden shadow-xl">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center gap-6">
              <button type="button" onClick={onClose} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"></path></g></svg>
              </button>
              <h2 className="font-bold text-xl">Edit profile</h2>
            </div>
            <button 
              type="submit"
              disabled={isPending}
              className={`bg-gray-900 hover:bg-black text-white font-bold py-1.5 px-4 rounded-full text-sm transition-colors ${
                isPending ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isPending ? 'Saving...' : 'Save'}
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea 
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-twitter-blue focus:ring-1 focus:ring-twitter-blue resize-none"
                placeholder="Add your bio"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Profile Picture URL</label>
              <input 
                type="text"
                value={image}
                onChange={e => setImage(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-twitter-blue focus:ring-1 focus:ring-twitter-blue"
                placeholder="https://example.com/my-avatar.jpg"
              />
              <p className="text-xs text-gray-500 mt-1">Paste a link to an image for your avatar.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image URL</label>
              <input 
                type="text"
                value={coverImage}
                onChange={e => setCoverImage(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-twitter-blue focus:ring-1 focus:ring-twitter-blue"
                placeholder="https://example.com/my-banner.jpg"
              />
              <p className="text-xs text-gray-500 mt-1">Paste a link to an image for your profile banner.</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
