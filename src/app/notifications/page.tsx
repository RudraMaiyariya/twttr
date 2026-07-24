"use client";

import { useState } from 'react';
import Link from 'next/link';
import { getNotifications, markNotificationsAsRead } from '@/actions/notificationActions';
import useSWR from 'swr';
import { Heart, Repeat2, MessageCircle, User } from 'lucide-react';

export default function NotificationsPage() {
  const { data: notifications, error, isLoading } = useSWR(
    'notifications', 
    () => {
      markNotificationsAsRead(); // Side effect to mark them read when viewed
      return getNotifications();
    }, 
    { refreshInterval: 60000, revalidateOnFocus: true }
  );

  const getNotificationContent = (notif: any) => {
    const actorName = notif.actor.name;
    const actorLink = (
      <Link href={`/${actorName}`} className="font-bold text-text-primary hover:underline">
        {actorName}
      </Link>
    );

    if (notif.type === 'LIKE') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Heart size={24} className="text-accent-red" fill="currentColor" />
            <div className="w-8 h-8 bg-text-muted rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div className="text-text-primary mt-1">
            {actorLink} liked your tweet
          </div>
          {notif.tweet && <div className="text-text-secondary mt-1 text-[15px]">{notif.tweet.content}</div>}
        </div>
      );
    }
    
    if (notif.type === 'RETWEET') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Repeat2 size={24} className="text-accent-green" />
            <div className="w-8 h-8 bg-text-muted rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div className="text-text-primary mt-1">
            {actorLink} retweeted your tweet
          </div>
          {notif.tweet && <div className="text-text-secondary mt-1 text-[15px]">{notif.tweet.content}</div>}
        </div>
      );
    }

    if (notif.type === 'REPLY') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <MessageCircle size={24} className="text-twitter-blue" fill="currentColor" />
            <div className="w-8 h-8 bg-text-muted rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div className="text-text-primary mt-1">
            {actorLink} replied to you
          </div>
          {notif.tweet && <div className="text-text-secondary mt-1 text-[15px]">{notif.tweet.content}</div>}
        </div>
      );
    }

    if (notif.type === 'FOLLOW') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <User size={24} className="text-twitter-blue" fill="currentColor" />
            <div className="w-8 h-8 bg-text-muted rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div className="text-text-primary mt-1">
            {actorLink} followed you
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="bg-card-bg w-full min-h-screen">
      <div className="border-b border-border-color px-4 py-3 sticky top-0 bg-header-bg backdrop-blur-md z-10">
        <h1 className="font-bold text-xl text-text-primary">Notifications</h1>
      </div>
      
      {isLoading ? (
        <div className="p-8 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-twitter-blue"></div>
        </div>
      ) : !notifications || notifications.length === 0 ? (
        <div className="p-12 flex flex-col items-center justify-center text-center">
          <h2 className="text-[28px] font-bold text-text-primary mb-2">Nothing to see here — yet</h2>
          <p className="text-text-secondary text-[15px]">When someone likes or replies to one of your Tweets, you&apos;ll see it here.</p>
        </div>
      ) : (
        <div className="divide-y divide-border-color border-b border-border-color">
          {notifications.map((notif: any) => (
            <div key={notif.id} className={`p-4 hover:bg-card-bg-hover transition-colors ${!notif.read ? 'bg-twitter-blue/5' : ''}`}>
              {notif.tweet ? (
                <Link href={`/tweet/${notif.tweetId}`} className="block">
                  {getNotificationContent(notif)}
                </Link>
              ) : (
                <div className="block">
                  {getNotificationContent(notif)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
