import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { getAllUsers, getAllTweets, deleteUser, deleteTweet } from '@/actions/adminActions';
import Link from 'next/link';

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect('/login');
  }

  // @ts-ignore
  const userId = session.user.id as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user?.isAdmin) {
    return (
      <div className="p-8 text-center bg-white min-h-screen">
        <h1 className="text-2xl font-bold text-red-500 mb-4">Access Denied</h1>
        <p>You must be an administrator to view this page.</p>
        <Link href="/" className="text-twitter-blue hover:underline mt-4 inline-block">Return Home</Link>
      </div>
    );
  }

  const users = await getAllUsers();
  const tweets = await getAllTweets();

  return (
    <div className="bg-white min-h-screen p-6 max-w-5xl mx-auto border-x border-gray-200">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Link href="/" className="text-twitter-blue hover:underline">Return Home</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Users Panel */}
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold mb-4 border-b border-gray-200 pb-2">Manage Users ({users.length})</h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between bg-white p-3 rounded shadow-sm border border-gray-100">
                <div>
                  <div className="font-bold flex items-center gap-2">
                    {u.name}
                    {u.isAdmin && <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded-full">ADMIN</span>}
                  </div>
                  <div className="text-xs text-gray-500">Joined: {new Date(u.createdAt).toLocaleDateString()}</div>
                  <div className="text-xs text-gray-500">Tweets: {u._count.tweets}</div>
                </div>
                {!u.isAdmin && (
                  <form action={async () => {
                    'use server';
                    await deleteUser(u.id);
                  }}>
                    <button type="submit" className="text-red-500 hover:text-red-700 text-sm font-medium hover:bg-red-50 px-2 py-1 rounded transition-colors">
                      Delete
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tweets Panel */}
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold mb-4 border-b border-gray-200 pb-2">Manage Tweets ({tweets.length})</h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {tweets.map(t => (
              <div key={t.id} className="flex flex-col bg-white p-3 rounded shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-sm">{t.author.name}</span>
                  <form action={async () => {
                    'use server';
                    await deleteTweet(t.id);
                  }}>
                    <button type="submit" className="text-red-500 hover:text-red-700 text-xs font-medium hover:bg-red-50 px-2 py-1 rounded transition-colors">
                      Delete
                    </button>
                  </form>
                </div>
                <p className="text-sm text-gray-800 line-clamp-3">{t.content}</p>
                <div className="text-[10px] text-gray-400 mt-2">{new Date(t.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
