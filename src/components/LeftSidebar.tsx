"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { getUnreadNotificationsCount } from '@/actions/notificationActions';
import { useEffect, useState } from 'react';

export default function LeftSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (session) {
      const fetchCount = () => {
        getUnreadNotificationsCount().then(setUnreadCount);
      };
      
      fetchCount();
      const interval = setInterval(fetchCount, 5000); // Poll every 5s
      return () => clearInterval(interval);
    }
  }, [session, pathname]);

  if (!session) return null; // Don't show sidebar for logged out users

  const navItems = [
    { name: 'Home', href: '/', icon: '🏠' },
    { name: 'Explore', href: '/explore', icon: '🔍' },
    { name: 'Notifications', href: '/notifications', icon: '🔔', badge: unreadCount },
    { name: 'Group Chats', href: '/messages', icon: '✉️' },
  ];

  // @ts-ignore
  const userHandle = session?.user?.name || 'user';

  return (
    <div className="w-[250px] flex-shrink-0 h-screen sticky top-0 flex flex-col justify-between py-6 px-4">
      <div>
        {/* Logo */}
        <Link href="/" className="inline-block text-twitter-blue font-bold text-3xl tracking-tight mb-8 px-4 hover:bg-blue-50 rounded-full p-2 transition-colors">
          twttr
        </Link>

        {/* Nav Links */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-4 text-xl px-4 py-3 rounded-full hover:bg-gray-100 transition-colors w-fit ${isActive ? 'font-bold' : ''} relative`}
              >
                <div className="relative">
                  <span className="text-2xl">{item.icon}</span>
                  {item.badge ? (
                    <span className="absolute -top-1 -right-2 bg-twitter-blue text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  ) : null}
                </div>
                {item.name}
              </Link>
            );
          })}
          <Link
            href={`/${userHandle}`}
            className={`flex items-center gap-4 text-xl px-4 py-3 rounded-full hover:bg-gray-100 transition-colors w-fit ${pathname === `/${userHandle}` ? 'font-bold' : ''}`}
          >
            <span className="text-2xl">👤</span>
            Profile
          </Link>
        </nav>

        {/* Post Button */}
        <Link href="/" className="mt-8 block w-11/12 bg-twitter-blue hover:bg-blue-500 text-white font-bold text-xl py-3 text-center rounded-full transition-colors shadow-sm">
          Tweet
        </Link>
      </div>

      {/* User Dropdown / Logout */}
      <button 
        onClick={() => signOut({ callbackUrl: '/login' })}
        className="flex items-center gap-3 p-3 rounded-full hover:bg-gray-100 transition-colors text-left"
      >
        <div className="w-10 h-10 bg-gray-300 rounded-full overflow-hidden flex-shrink-0">
          <img src={`https://ui-avatars.com/api/?name=${userHandle}`} alt="Avatar" className="w-full h-full" />
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="font-bold text-[15px] truncate">{userHandle}</div>
          <div className="text-gray-500 text-[15px] truncate">@{userHandle}</div>
        </div>
        <div className="text-gray-500">···</div>
      </button>
    </div>
  );
}
