'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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
      {/* 2010s Retro Twitter Styling */}
      <div className="w-full max-w-[540px] bg-white rounded-lg shadow-md overflow-hidden border border-gray-300">
        
        {/* Header */}
        <div className="bg-[#e8f4fa] border-b border-[#c2e1f5] p-5">
          <h1 className="text-[22px] font-bold text-gray-800 text-center tracking-tight">
            Welcome to twttr.
          </h1>
          <p className="text-sm text-gray-600 text-center mt-1">
            Connect with your friends — and other fascinating people. Get in-the-moment updates on the things that interest you.
          </p>
        </div>

        {/* Body */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="max-w-[320px] mx-auto">
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded text-sm mb-4">
                {error}
              </div>
            )}
            
            <div className="mb-4">
              <label className="block text-gray-700 text-[13px] font-bold mb-1" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-twitter-blue"
                disabled={loading}
              />
            </div>
            
            <div className="mb-5">
              <label className="block text-gray-700 text-[13px] font-bold mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-twitter-blue"
                disabled={loading}
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="submit"
                disabled={loading || !username || !password}
                className={`bg-twitter-blue hover:bg-blue-500 text-white font-bold py-[6px] px-4 rounded shadow-sm text-sm ${
                  loading || !username || !password ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              
              <div className="text-[12px] text-gray-500 flex flex-col items-end">
                <span>New here?</span>
                <a href="/signup" className="text-twitter-blue hover:underline">Sign up now!</a>
              </div>
            </div>
          </form>
        </div>
      </div>
      
      {/* Footer link for retro feel */}
      <div className="mt-8 text-[12px] text-gray-400">
        © 2011 twttr · About Us · Contact · Blog · Status · API
      </div>
    </div>
  );
}
