"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export default function ProfileSidebar() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="bg-card-bg rounded-lg overflow-hidden shadow-sm border border-border-color animate-pulse">
        <div className="h-20 bg-card-bg-secondary"></div>
        <div className="px-4 pb-4 relative">
          <div className="w-16 h-16 bg-text-muted border-2 border-card-bg rounded -mt-8 mb-2 shadow"></div>
          <div className="h-4 bg-card-bg-secondary rounded w-1/2 mb-2"></div>
          <div className="h-3 bg-card-bg-secondary rounded w-1/3"></div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="bg-card-bg rounded-lg overflow-hidden shadow-sm border border-border-color text-center p-6">
        <h2 className="font-bold text-text-primary text-lg mb-2">New to twttr?</h2>
        <p className="text-text-secondary text-sm mb-4">Sign in or sign up to get your own personalized timeline!</p>
        <div className="flex gap-2">
          <a 
            href="/login"
            className="bg-card-bg-secondary hover:bg-card-bg-hover text-text-primary border border-border-color font-bold py-2 px-4 rounded-full w-full transition-colors"
          >
            Log In
          </a>
          <a 
            href="/signup"
            className="bg-twitter-blue hover:bg-twitter-blue-hover text-white font-bold py-2 px-4 rounded-full w-full transition-colors"
          >
            Sign Up
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card-bg rounded-lg overflow-hidden shadow-sm border border-border-color">
      <div className="h-20 bg-twitter-blue"></div>
      <div className="px-4 pb-4 relative">
        <img 
          src={session.user.image || `https://ui-avatars.com/api/?name=${session.user.name}`} 
          alt="Avatar" 
          className="w-16 h-16 bg-card-bg border-2 border-card-bg rounded -mt-8 mb-2 shadow object-cover"
        />
        <h2 className="font-bold text-text-primary text-lg">{session.user.name}</h2>
        <p className="text-text-secondary text-sm">@{session.user.name?.replace(/\s+/g, '').toLowerCase()}</p>
        
        <div className="flex gap-4 mt-4 border-t border-border-color-light pt-3">
          <div>
            <div className="text-xs text-text-secondary font-bold uppercase">Tweets</div>
            <div className="text-twitter-blue font-bold text-lg">-</div>
          </div>
          <div>
            <div className="text-xs text-text-secondary font-bold uppercase">Following</div>
            <div className="text-twitter-blue font-bold text-lg">0</div>
          </div>
          <div>
            <div className="text-xs text-text-secondary font-bold uppercase">Followers</div>
            <div className="text-twitter-blue font-bold text-lg">0</div>
          </div>
        </div>

        <button 
          onClick={() => signOut()}
          className="mt-4 text-xs text-error-text hover:underline w-full text-left"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
