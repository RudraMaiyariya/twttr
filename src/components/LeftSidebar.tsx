"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { getUnreadNotificationsCount } from '@/actions/notificationActions';
import { useTheme } from './ThemeProvider';
import useSWR from 'swr';
import { 
  Home, 
  Search, 
  Bell, 
  Mail, 
  User, 
  Moon, 
  Sun,
  MoreHorizontal,
  Feather
} from 'lucide-react';

export default function LeftSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();

  // Use SWR for intelligent data fetching - polls every 30s only when window is focused
  const { data: unreadCount = 0 } = useSWR(
    session ? 'unread-notifications' : null, 
    getUnreadNotificationsCount, 
    { refreshInterval: 30000, revalidateOnFocus: true }
  );

  if (!session) return null;

  const navItems = [
    { name: 'Home', href: '/', icon: <Home size={28} strokeWidth={2.5} /> },
    { name: 'Explore', href: '/explore', icon: <Search size={28} strokeWidth={2.5} /> },
    { name: 'Confessions', href: '/confessions', icon: <span className="text-[28px] leading-none">🤫</span> },
    { name: 'Notifications', href: '/notifications', icon: <Bell size={28} strokeWidth={2.5} />, badge: unreadCount },
    { name: 'Messages & Groups', href: '/messages', icon: <Mail size={28} strokeWidth={2.5} /> },
  ];

  const userHandle = session?.user?.name || 'user';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background md:bg-transparent border-t border-border-color md:border-t-0 md:w-[88px] xl:w-[275px] md:flex-shrink-0 md:h-screen md:sticky md:top-0 flex md:flex-col justify-between py-2 md:py-6 px-2 md:px-4">
      <div className="flex md:flex-col w-full justify-around md:justify-start">
        {/* Logo */}
        <Link href="/" className="hidden md:inline-block text-twitter-blue mb-6 px-4 hover:bg-sidebar-hover rounded-full p-2 transition-colors w-fit">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-8 h-8 fill-current"><g><path d="M23.643 4.937c-.835.37-1.732.62-2.675.733.962-.576 1.7-1.49 2.048-2.578-.9.534-1.897.922-2.958 1.13-.85-.904-2.06-1.47-3.4-1.47-2.572 0-4.658 2.086-4.658 4.66 0 .364.042.718.12 1.06-3.873-.195-7.304-2.05-9.602-4.868-.4.69-.63 1.49-.63 2.342 0 1.616.823 3.043 2.072 3.878-.764-.025-1.482-.234-2.11-.583v.06c0 2.257 1.605 4.14 3.737 4.568-.392.106-.803.162-1.227.162-.3 0-.593-.028-.877-.082.593 1.85 2.313 3.198 4.352 3.234-1.595 1.25-3.604 1.995-5.786 1.995-.376 0-.747-.022-1.112-.065 2.062 1.323 4.51 2.093 7.14 2.093 8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602.91-.658 1.7-1.477 2.323-2.41z"></path></g></svg>
        </Link>

        {/* Nav Links */}
        <nav className="flex flex-row md:flex-col w-full justify-around md:justify-start gap-0 md:gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-5 text-xl p-3 md:px-4 rounded-full hover:bg-sidebar-hover transition-colors w-fit text-text-primary ${isActive ? 'font-bold' : ''} relative`}
              >
                <div className="relative">
                  {item.icon}
                  {item.badge ? (
                    <span className="absolute -top-1 -right-2 bg-badge-bg text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-card-bg min-w-[20px] text-center flex items-center justify-center">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  ) : null}
                </div>
                <span className="hidden xl:inline pr-4">{item.name}</span>
              </Link>
            );
          })}
          <Link
            href={`/${userHandle}`}
            className={`flex items-center gap-5 text-xl p-3 md:px-4 rounded-full hover:bg-sidebar-hover transition-colors w-fit text-text-primary ${pathname === `/${userHandle}` ? 'font-bold' : ''}`}
          >
            <User size={28} strokeWidth={2.5} />
            <span className="hidden xl:inline pr-4">Profile</span>
          </Link>
        </nav>

        {/* Post Button */}
        <Link href="/" className="hidden md:flex mt-8 w-14 h-14 xl:w-11/12 bg-twitter-blue hover:bg-twitter-blue-hover text-white font-bold text-[17px] rounded-full transition-colors shadow-sm items-center justify-center gap-2 mx-auto xl:mx-0">
          <Feather size={24} className="xl:hidden" />
          <span className="hidden xl:inline">Post</span>
        </Link>
      </div>

      {/* Bottom section */}
      <div className="hidden md:flex flex-col space-y-2">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-5 p-3 xl:px-4 rounded-full hover:bg-sidebar-hover transition-colors text-left w-fit text-text-primary font-medium mx-auto xl:mx-0"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? <Moon size={28} /> : <Sun size={28} />}
          <span className="hidden xl:inline text-[17px] pr-2">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
        </button>

        <button 
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center justify-center xl:justify-start gap-3 p-3 mt-2 rounded-full hover:bg-sidebar-hover transition-colors text-left w-full"
        >
          <div className="w-10 h-10 bg-text-muted rounded-full overflow-hidden flex-shrink-0 mx-auto xl:mx-0">
            <img src={`https://ui-avatars.com/api/?name=${userHandle}`} alt="Avatar" className="w-full h-full" />
          </div>
          <div className="hidden xl:block flex-1 overflow-hidden">
            <div className="font-bold text-[15px] leading-tight truncate text-text-primary">{userHandle}</div>
            <div className="text-text-secondary text-[15px] truncate">@{userHandle}</div>
          </div>
          <MoreHorizontal className="hidden xl:block text-text-secondary flex-shrink-0" size={20} />
        </button>
      </div>
    </div>
  );
}
