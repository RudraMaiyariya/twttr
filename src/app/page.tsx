import TweetBox from '@/components/TweetBox';
import Tweet from '@/components/Tweet';
import ProfileSidebar from '@/components/ProfileSidebar';
import TrendsSidebar from '@/components/TrendsSidebar';
import { getTweets } from '@/actions/tweetActions';

export default async function Home() {
  const tweets = await getTweets();

  return (
    <div className="flex justify-center gap-6 w-full max-w-5xl mx-auto px-4">
      {/* Left Column */}
      <div className="w-[300px] flex-shrink-0 hidden md:block">
        <ProfileSidebar />
        <TrendsSidebar />
      </div>

      {/* Main Column (Feed) */}
      <div className="flex-1 max-w-[600px] flex-shrink-0 bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden">
        <TweetBox />
        
        <div className="divide-y divide-gray-200">
          {tweets.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No tweets yet. Be the first to post!
            </div>
          ) : (
            tweets.map((tweet) => (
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
