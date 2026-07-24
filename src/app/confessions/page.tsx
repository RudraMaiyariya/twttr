import { getConfessions } from '@/actions/confessionActions';
import ConfessionForm from './ConfessionForm';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export default async function ConfessionsPage() {
  const confessions = await getConfessions();
  const session = await getServerSession(authOptions);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border-color p-4">
        <h1 className="text-xl font-bold text-text-primary">Anonymous Confessions</h1>
        <p className="text-sm text-text-secondary">Shh... Nobody knows who posts here. 🤫</p>
      </div>

      {/* Post Form */}
      {session?.user ? (
        <ConfessionForm />
      ) : (
        <div className="bg-card-bg-secondary p-8 border-b border-border-color text-center">
          <h2 className="text-xl font-bold text-text-primary mb-2">Join the secrets</h2>
          <p className="text-text-secondary">You must be logged in to post an anonymous confession.</p>
        </div>
      )}

      {/* Confessions Feed */}
      <div className="flex-1">
        {confessions.length === 0 ? (
          <div className="text-center p-8 text-text-secondary">
            No confessions yet. Be the first to spill a secret!
          </div>
        ) : (
          confessions.map((confession: any) => (
            <div key={confession.id} className="p-4 border-b border-border-color hover:bg-card-bg transition-colors">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-xl flex-shrink-0">
                  🎭
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <div className="font-bold text-text-primary">Anonymous</div>
                    <div className="text-text-muted text-sm">
                      {new Date(confession.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  {/* Admin view sees author info if available */}
                  {confession.author && (
                    <div className="text-[10px] text-error-text mb-2 bg-error-bg px-2 py-0.5 rounded w-fit">
                      Admin visible: Posted by {confession.author.name}
                    </div>
                  )}
                  <p className="text-[15px] text-text-primary mt-1 whitespace-pre-wrap">
                    {confession.content}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
