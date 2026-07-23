import TweetBox from '@/components/TweetBox';
import Tweet from '@/components/Tweet';
import ProfileSidebar from '@/components/ProfileSidebar';
import TrendsSidebar from '@/components/TrendsSidebar';
import { getTweets } from '@/actions/tweetActions';

export default async function Home() {
  const tweets = await getTweets();

  return (
    <div className="bg-white w-full">
      <div className="border-b border-gray-200 px-4 py-3 sticky top-0 bg-white/90 backdrop-blur-md z-10">
        <h1 className="font-bold text-xl">Home</h1>
      </div>
      <TweetBox />
        
        <div className="divide-y divide-gray-200">
          {tweets.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No tweets yet. Be the first to post!
            </div>
          ) : (
            tweets.map((tweet) => {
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
              );
            })
          )}
      </div>
    </div>
  );
}
