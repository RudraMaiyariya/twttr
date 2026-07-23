import { getUserProfile } from '@/actions/userActions';
import Tweet from '@/components/Tweet';
import ProfileSidebar from '@/components/ProfileSidebar';
import TrendsSidebar from '@/components/TrendsSidebar';
import FollowButton from '@/components/FollowButton';
import Link from 'next/link';
import ProfileHeader from '@/components/ProfileHeader';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export default async function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = await params;
  const user = await getUserProfile(resolvedParams.username);
  const session = await getServerSession(authOptions);

  if (!user) {
    return (
      <div className="flex justify-center gap-6 w-full max-w-5xl mx-auto px-4">
        <div className="flex-1 max-w-[600px] bg-white rounded-lg shadow-sm border border-gray-300 p-8 text-center text-gray-500">
          User not found.
        </div>
      </div>
    );
  }

  // @ts-ignore
  const currentUserId = session?.user?.id as string | undefined;
  const isOwnProfile = currentUserId === user.id;

  // @ts-ignore
  const isFollowing = user.followers && user.followers.length > 0;

  return (
    <div className="bg-white w-full">
      
      {/* Profile Header */}

        <div className="flex items-center gap-4 px-4 py-3 sticky top-0 bg-white/90 backdrop-blur-md z-10 border-b border-gray-200">
          <Link href="/" className="hover:bg-gray-100 p-2 rounded-full transition-colors">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"></path></g></svg>
          </Link>
          <h1 className="font-bold text-xl">{user.name}</h1>
        </div>
        
        <ProfileHeader user={user} isOwnProfile={isOwnProfile} isFollowing={isFollowing} />

        {/* Profile Feed */}
        <div className="divide-y divide-gray-200">
          {user.tweets.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              @{user.name} hasn't tweeted yet.
            </div>
          ) : (
            user.tweets.map((tweet) => {
              // @ts-ignore
              const displayTweet = tweet.originalTweet || tweet;
              // @ts-ignore
              const retweetedBy = tweet.originalTweet ? tweet.author.name : undefined;
              return (
                <Tweet
                  key={tweet.id}
                  id={displayTweet.id}
                  author={displayTweet.author?.name || 'Unknown User'}
                  handle={displayTweet.author?.name ? displayTweet.author.name.replace(/\s+/g, '').toLowerCase() : 'unknown'}
                  avatar={displayTweet.author?.image || `https://ui-avatars.com/api/?name=${displayTweet.author?.name || 'Unknown'}`}
                  time={new Date(displayTweet.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  content={displayTweet.content}
                  retweetedBy={retweetedBy}
                  likesCount={displayTweet._count.likes}
                  repliesCount={displayTweet._count.replies}
                  retweetsCount={displayTweet._count.retweets}
                  hasLiked={displayTweet.likes?.length > 0}
                  hasRetweeted={displayTweet.retweets?.length > 0}
                />
              )
            })
          )}
      </div>
    </div>
  );
}
