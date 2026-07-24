'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      redirect: false,
      username,
      password,
    });

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push('/');
      router.refresh();
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center">
      {/* Theme toggle for login page */}
      <button
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-2 rounded-full hover:bg-sidebar-hover transition-colors text-2xl"
        title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      >
        {theme === 'light' ? '🌙' : '☀️'}
      </button>

      <div className="w-full max-w-[540px] bg-card-bg rounded-lg shadow-md overflow-hidden border border-border-color">
        
        {/* Header */}
        <div className="bg-card-bg-secondary border-b border-border-color p-5">
          <h1 className="text-[22px] font-bold text-text-primary text-center tracking-tight">
            Welcome to twttr.
          </h1>
          <p className="text-sm text-text-secondary text-center mt-1">
            Connect with your friends — and other fascinating people. Get in-the-moment updates on the things that interest you.
          </p>
        </div>

        {/* Body */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="max-w-[320px] mx-auto">
            {error && (
              <div className="bg-error-bg border border-error-border text-error-text px-4 py-2 rounded text-sm mb-4">
                {error}
              </div>
            )}
            
            <div className="mb-4">
              <label className="block text-text-secondary text-[13px] font-bold mb-1" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-input-border rounded p-2 text-sm focus:outline-none focus:border-twitter-blue bg-input-bg text-text-primary"
                disabled={loading}
              />
            </div>
            
            <div className="mb-5">
              <label className="block text-text-secondary text-[13px] font-bold mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-input-border rounded p-2 text-sm focus:outline-none focus:border-twitter-blue bg-input-bg text-text-primary"
                disabled={loading}
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="submit"
                disabled={loading || !username || !password}
                className={`bg-twitter-blue hover:bg-twitter-blue-hover text-white font-bold py-[6px] px-4 rounded shadow-sm text-sm ${
                  loading || !username || !password ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              
              <div className="text-[12px] text-text-secondary flex flex-col items-end">
                <span>New here?</span>
                <a href="/signup" className="text-twitter-blue hover:underline">Sign up now!</a>
              </div>
            </div>
          </form>
        </div>
      </div>
      
      {/* Footer link for retro feel */}
      <div className="mt-8 text-[12px] text-text-muted">
        © 2011 twttr · About Us · Contact · Blog · Status · API
      </div>
    </div>
  );
}
