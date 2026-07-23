"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export default function ProfileSidebar() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-300 animate-pulse">
        <div className="h-20 bg-gray-200"></div>
        <div className="px-4 pb-4 relative">
          <div className="w-16 h-16 bg-gray-300 border-2 border-white rounded -mt-8 mb-2 shadow"></div>
          <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/3"></div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-300 text-center p-6">
        <h2 className="font-bold text-gray-900 text-lg mb-2">New to twttr?</h2>
        <p className="text-gray-500 text-sm mb-4">Sign in or sign up to get your own personalized timeline!</p>
        <div className="flex gap-2">
          <a 
            href="/login"
            className="bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-300 font-bold py-2 px-4 rounded-full w-full transition-colors"
          >
            Log In
          </a>
          <a 
            href="/signup"
            className="bg-twitter-blue hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-full w-full transition-colors"
          >
            Sign Up
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-300">
      <div className="h-20 bg-twitter-blue"></div>
      <div className="px-4 pb-4 relative">
        <img 
          src={session.user.image || `https://ui-avatars.com/api/?name=${session.user.name}`} 
          alt="Avatar" 
          className="w-16 h-16 bg-white border-2 border-white rounded -mt-8 mb-2 shadow object-cover"
        />
        <h2 className="font-bold text-gray-900 text-lg">{session.user.name}</h2>
        <p className="text-gray-500 text-sm">@{session.user.name?.replace(/\s+/g, '').toLowerCase()}</p>
        
        <div className="flex gap-4 mt-4 border-t border-gray-100 pt-3">
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase">Tweets</div>
            <div className="text-twitter-blue font-bold text-lg">-</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase">Following</div>
            <div className="text-twitter-blue font-bold text-lg">0</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase">Followers</div>
            <div className="text-twitter-blue font-bold text-lg">0</div>
          </div>
        </div>

        <button 
          onClick={() => signOut()}
          className="mt-4 text-xs text-red-500 hover:underline w-full text-left"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
