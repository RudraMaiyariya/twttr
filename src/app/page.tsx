import TweetBox from '@/components/TweetBox';
import Tweet from '@/components/Tweet';
import ProfileSidebar from '@/components/ProfileSidebar';
import TrendsSidebar from '@/components/TrendsSidebar';
import { getTweets } from '@/actions/tweetActions';

export default async function Home() {
  const tweets = await getTweets();

  return (
    <div className="flex gap-4">
      <div className="w-[300px] flex-shrink-0">
        <ProfileSidebar />
        <TrendsSidebar />
      </div>

      <div className="flex-1 max-w-[600px] bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden">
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
                author={tweet.author}
                handle={tweet.handle}
                // Formatting time dynamically for now since createdAt is a Date
                time={new Date(tweet.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                content={tweet.content}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
