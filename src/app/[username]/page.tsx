import { getUserProfile } from '@/actions/userActions';
import Tweet from '@/components/Tweet';
import ProfileSidebar from '@/components/ProfileSidebar';
import TrendsSidebar from '@/components/TrendsSidebar';
import FollowButton from '@/components/FollowButton';
import Link from 'next/link';

export default async function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = await params;
  const user = await getUserProfile(resolvedParams.username);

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
  const isFollowing = user.followers && user.followers.length > 0;

  return (
    <div className="flex justify-center gap-6 w-full max-w-5xl mx-auto px-4">
      {/* Left Column (Shared) */}
      <div className="w-[300px] flex-shrink-0 hidden md:block">
        <ProfileSidebar />
        <TrendsSidebar />
      </div>

      {/* Main Column (Profile) */}
      <div className="flex-1 max-w-[600px] flex-shrink-0 bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden">
        
        {/* Profile Header */}
        <div className="border-b border-gray-200">
          <div className="h-32 bg-twitter-blue relative"></div>
          <div className="px-4 pb-4 bg-white relative">
            <div className="flex justify-between items-end mb-2">
              <div className="w-24 h-24 bg-gray-300 border-4 border-white rounded -mt-12 overflow-hidden shadow-sm relative z-10">
                <img 
                  src={`https://ui-avatars.com/api/?name=${user.name}&size=128`} 
                  alt={`${user.name}'s avatar`} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="pt-2">
                <FollowButton targetUserId={user.id} isFollowing={isFollowing} />
              </div>
            </div>
            
            <h1 className="font-bold text-gray-900 text-xl leading-tight">{user.name}</h1>
            <p className="text-gray-500 text-sm mb-4">@{user.name.replace(/\s+/g, '').toLowerCase()}</p>
            
            <div className="flex gap-6 text-sm">
              <div className="flex items-center gap-1 cursor-pointer">
                <strong className="text-gray-900">{user._count.tweets}</strong>
                <span className="text-gray-500 hover:text-twitter-blue">Tweets</span>
              </div>
              <div className="flex items-center gap-1 cursor-pointer">
                <strong className="text-gray-900">{user._count.following}</strong>
                <span className="text-gray-500 hover:text-twitter-blue">Following</span>
              </div>
              <div className="flex items-center gap-1 cursor-pointer">
                <strong className="text-gray-900">{user._count.followers}</strong>
                <span className="text-gray-500 hover:text-twitter-blue">Followers</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Feed */}
        <div className="divide-y divide-gray-200">
          {user.tweets.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              @{user.name} hasn't tweeted yet.
            </div>
          ) : (
            user.tweets.map((tweet) => (
              <Tweet
                key={tweet.id}
                id={tweet.id}
                author={tweet.author?.name || 'Unknown User'}
                handle={tweet.author?.name ? tweet.author.name.replace(/\s+/g, '').toLowerCase() : 'unknown'}
                avatar={tweet.author?.image || `https://ui-avatars.com/api/?name=${tweet.author?.name || 'Unknown'}`}
                time={new Date(tweet.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                content={tweet.content}
                // @ts-ignore
                likesCount={tweet._count.likes}
                // @ts-ignore
                repliesCount={tweet._count.replies}
                // @ts-ignore
                hasLiked={tweet.likes?.length > 0}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
