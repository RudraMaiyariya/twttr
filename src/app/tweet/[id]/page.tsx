import { getTweetById } from '@/actions/tweetActions';
import Tweet from '@/components/Tweet';
import TweetBox from '@/components/TweetBox';
import ProfileSidebar from '@/components/ProfileSidebar';
import TrendsSidebar from '@/components/TrendsSidebar';
import Link from 'next/link';

export default async function SingleTweetPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const tweet = await getTweetById(Number(resolvedParams.id));

  if (!tweet) {
    return (
      <div className="flex justify-center gap-6 w-full max-w-5xl mx-auto px-4">
        <div className="flex-1 max-w-[600px] bg-white rounded-lg shadow-sm border border-gray-300 p-8 text-center text-gray-500">
          Tweet not found.
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center gap-6 w-full max-w-5xl mx-auto px-4">
      {/* Left Column */}
      <div className="w-[300px] flex-shrink-0 hidden md:block">
        <ProfileSidebar />
        <TrendsSidebar />
      </div>

      {/* Main Column */}
      <div className="flex-1 max-w-[600px] flex-shrink-0 bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 p-3 bg-gray-50 flex items-center gap-3">
          <Link href="/" className="text-twitter-blue hover:underline text-sm font-bold">
            ← Back to Home
          </Link>
        </div>

        {/* The Tweet */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gray-300 rounded overflow-hidden flex-shrink-0">
              <img 
                src={tweet.author?.image || `https://ui-avatars.com/api/?name=${tweet.author?.name || 'Unknown'}`}
                alt="avatar" 
                className="w-full h-full object-cover" 
              />
            </div>
            <div>
              <Link href={`/${tweet.author.name}`} className="font-bold text-gray-900 hover:underline block leading-tight">
                {tweet.author.name}
              </Link>
              <span className="text-sm text-gray-500">@{tweet.author.name.replace(/\s+/g, '').toLowerCase()}</span>
            </div>
          </div>
          <p className="text-gray-900 text-[20px] leading-snug mb-4 whitespace-pre-wrap">{tweet.content}</p>
          <div className="text-sm text-gray-500 mb-4 pb-4 border-b border-gray-100">
            {new Date(tweet.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(tweet.createdAt).toLocaleDateString()}
          </div>
          <div className="flex gap-6 text-sm text-gray-500 font-bold border-b border-gray-100 pb-4">
            <span><strong className="text-gray-900">{tweet._count.replies}</strong> Replies</span>
            <span><strong className="text-gray-900">{tweet._count.likes}</strong> Likes</span>
          </div>
        </div>

        {/* Reply Box */}
        <div className="bg-gray-50 border-b border-gray-200">
          <TweetBox parentId={tweet.id} />
        </div>

        {/* Replies */}
        <div className="divide-y divide-gray-200">
          {tweet.replies.map((reply) => (
            <Tweet
              key={reply.id}
              id={reply.id}
              author={reply.author?.name || 'Unknown User'}
              handle={reply.author?.name ? reply.author.name.replace(/\s+/g, '').toLowerCase() : 'unknown'}
              avatar={reply.author?.image || `https://ui-avatars.com/api/?name=${reply.author?.name || 'Unknown'}`}
              time={new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              content={reply.content}
              // @ts-ignore
              likesCount={reply._count.likes}
              // @ts-ignore
              repliesCount={reply._count.replies}
              // @ts-ignore
              hasLiked={reply.likes?.length > 0}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
