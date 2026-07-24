import { getTweetById } from '@/actions/tweetActions';
import Tweet from '@/components/Tweet';
import TweetBox from '@/components/TweetBox';
import Link from 'next/link';

export default async function SingleTweetPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const tweet = await getTweetById(Number(resolvedParams.id));

  if (!tweet) {
    return (
      <div className="bg-card-bg w-full p-8 text-center text-text-secondary">
        Tweet not found.
      </div>
    );
  }

  return (
    <div className="bg-card-bg w-full">
      {/* Header */}
        <div className="border-b border-border-color p-3 bg-card-bg-secondary flex items-center gap-3">
          <Link href="/" className="text-twitter-blue hover:underline text-sm font-bold">
            ← Back to Home
          </Link>
        </div>

        {/* The Tweet */}
        <div className="p-4 border-b border-border-color bg-card-bg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-text-muted rounded overflow-hidden flex-shrink-0">
              <img 
                src={tweet.author?.image || `https://ui-avatars.com/api/?name=${tweet.author?.name || 'Unknown'}`}
                alt="avatar" 
                className="w-full h-full object-cover" 
              />
            </div>
            <div>
              <Link href={`/${tweet.author.name}`} className="font-bold text-text-primary hover:underline block leading-tight">
                {tweet.author.name}
              </Link>
              <span className="text-sm text-text-secondary">@{tweet.author.name.replace(/\s+/g, '').toLowerCase()}</span>
            </div>
          </div>
          <p className="text-text-primary text-[20px] leading-snug mb-4 whitespace-pre-wrap">{tweet.content}</p>
          <div className="text-sm text-text-secondary mb-4 pb-4 border-b border-border-color-light">
            {new Date(tweet.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(tweet.createdAt).toLocaleDateString()}
          </div>
          <div className="flex gap-6 text-sm text-text-secondary font-bold border-b border-border-color-light pb-4 mt-2">
            <span><strong className="text-text-primary">{tweet._count.retweets}</strong> Retweets</span>
            <span><strong className="text-text-primary">{tweet._count.replies}</strong> Replies</span>
            <span><strong className="text-text-primary">{tweet._count.likes}</strong> Likes</span>
          </div>
        </div>

        {/* Reply Box */}
        <div className="bg-card-bg-secondary border-b border-border-color">
          <TweetBox parentId={tweet.id} />
        </div>

        {/* Replies */}
        <div className="divide-y divide-border-color">
          {tweet.replies.map((reply) => (
            <Tweet
              key={reply.id}
              id={reply.id}
              author={reply.author?.name || 'Unknown User'}
              handle={reply.author?.name ? reply.author.name.replace(/\s+/g, '').toLowerCase() : 'unknown'}
              avatar={reply.author?.image || `https://ui-avatars.com/api/?name=${reply.author?.name || 'Unknown'}`}
              time={new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              content={reply.content}
              likesCount={reply._count.likes}
              repliesCount={reply._count.replies}
              retweetsCount={reply._count.retweets}
              hasLiked={(reply as any).likes?.length > 0}
              hasRetweeted={(reply as any).retweets?.length > 0}
            />
          ))}
      </div>
    </div>
  );
}
