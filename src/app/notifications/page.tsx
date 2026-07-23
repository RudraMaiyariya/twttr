"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getNotifications, markNotificationsAsRead } from '@/actions/notificationActions';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNotifications().then(data => {
      setNotifications(data);
      setLoading(false);
      markNotificationsAsRead();
    });
  }, []);

  const getNotificationContent = (notif: any) => {
    const actorName = notif.actor.name;
    const actorLink = (
      <Link href={`/${actorName}`} className="font-bold text-gray-900 hover:underline">
        {actorName}
      </Link>
    );

    if (notif.type === 'LIKE') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-pink-500 text-2xl">❤️</span>
            <div className="w-8 h-8 bg-gray-300 rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div>
            {actorLink} liked your tweet
          </div>
          {notif.tweet && <div className="text-gray-500 mt-1">{notif.tweet.content}</div>}
        </div>
      );
    }
    
    if (notif.type === 'RETWEET') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-green-500 text-2xl">🔁</span>
            <div className="w-8 h-8 bg-gray-300 rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div>
            {actorLink} retweeted your tweet
          </div>
          {notif.tweet && <div className="text-gray-500 mt-1">{notif.tweet.content}</div>}
        </div>
      );
    }

    if (notif.type === 'REPLY') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-twitter-blue text-2xl">💬</span>
            <div className="w-8 h-8 bg-gray-300 rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div>
            {actorLink} replied to you
          </div>
          {notif.tweet && <div className="text-gray-500 mt-1">{notif.tweet.content}</div>}
        </div>
      );
    }

    if (notif.type === 'FOLLOW') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-blue-500 text-2xl">👤</span>
            <div className="w-8 h-8 bg-gray-300 rounded-full overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${actorName}`} alt="avatar" />
            </div>
          </div>
          <div>
            {actorLink} followed you
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="bg-white w-full min-h-screen">
      <div className="border-b border-gray-200 px-4 py-3 sticky top-0 bg-white/90 backdrop-blur-md z-10">
        <h1 className="font-bold text-xl">Notifications</h1>
      </div>
      
      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="p-12 flex flex-col items-center justify-center text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Nothing to see here — yet</h2>
          <p className="text-gray-500">When someone likes or replies to one of your Tweets, you'll see it here.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {notifications.map(notif => (
            <div key={notif.id} className={`p-4 hover:bg-gray-50 transition-colors ${!notif.read ? 'bg-blue-50/50' : ''}`}>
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
