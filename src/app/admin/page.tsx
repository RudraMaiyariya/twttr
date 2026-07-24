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

  const userId = session.user.id as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user?.isAdmin) {
    return (
      <div className="p-8 text-center bg-card-bg min-h-screen">
        <h1 className="text-2xl font-bold text-error-text mb-4">Access Denied</h1>
        <p className="text-text-secondary">You must be an administrator to view this page.</p>
        <Link href="/" className="text-twitter-blue hover:underline mt-4 inline-block">Return Home</Link>
      </div>
    );
  }

  const users = await getAllUsers();
  const tweets = await getAllTweets();

  return (
    <div className="bg-card-bg min-h-screen p-6 max-w-5xl mx-auto border-x border-border-color">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-text-primary">Admin Dashboard</h1>
        <Link href="/" className="text-twitter-blue hover:underline">Return Home</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Users Panel */}
        <div className="bg-card-bg-secondary rounded-xl border border-border-color p-6">
          <h2 className="text-xl font-bold mb-4 border-b border-border-color pb-2 text-text-primary">Manage Users ({users.length})</h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between bg-card-bg p-3 rounded shadow-sm border border-border-color-light">
                <div>
                  <div className="font-bold flex items-center gap-2 text-text-primary">
                    {u.name}
                    {u.isAdmin && <span className="bg-twitter-blue/20 text-twitter-blue text-[10px] px-2 py-0.5 rounded-full">ADMIN</span>}
                  </div>
                  <div className="text-xs text-text-secondary">Joined: {new Date(u.createdAt).toLocaleDateString()}</div>
                  <div className="text-xs text-text-secondary">Tweets: {u._count.tweets}</div>
                </div>
                {!u.isAdmin && (
                  <form action={async () => {
                    'use server';
                    await deleteUser(u.id);
                  }}>
                    <button type="submit" className="text-error-text hover:text-error-text/80 text-sm font-medium hover:bg-error-bg px-2 py-1 rounded transition-colors">
                      Delete
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tweets Panel */}
        <div className="bg-card-bg-secondary rounded-xl border border-border-color p-6">
          <h2 className="text-xl font-bold mb-4 border-b border-border-color pb-2 text-text-primary">Manage Tweets ({tweets.length})</h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {tweets.map(t => (
              <div key={t.id} className="flex flex-col bg-card-bg p-3 rounded shadow-sm border border-border-color-light">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-sm text-text-primary">{t.author.name}</span>
                  <form action={async () => {
                    'use server';
                    await deleteTweet(t.id);
                  }}>
                    <button type="submit" className="text-error-text hover:text-error-text/80 text-xs font-medium hover:bg-error-bg px-2 py-1 rounded transition-colors">
                      Delete
                    </button>
                  </form>
                </div>
                <p className="text-sm text-text-primary line-clamp-3">{t.content}</p>
                <div className="text-[10px] text-text-muted mt-2">{new Date(t.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
