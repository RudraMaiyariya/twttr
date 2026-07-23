import TweetBox from '@/components/TweetBox';
import Tweet from '@/components/Tweet';
import ProfileSidebar from '@/components/ProfileSidebar';
import TrendsSidebar from '@/components/TrendsSidebar';

// Moved outside the component to prevent re-creation on every render
const DUMMY_TWEETS = [
  {
    id: 1,
    author: 'Rishab Tanna',
    handle: 'rishaabkya',
    time: '2m',
    content: 'Just launched my own retro twitter clone! Let\'s go back to 2011 vibes. #BTechProject #Coding',
  },
  {
    id: 2,
    author: 'Ayush Soni',
    handle: 'ayushsoni',
    time: '1h',
    content: 'Bro this is actually looking insane. The 140 character limit is harder than I thought.',
  },
  {
    id: 3,
    author: 'Gaurav Joshi',
    handle: 'gauravjoshi',
    time: '4h',
    content: 'Can we get the classic fail whale next?',
  },
];

export default function Home() {
  return (
    <div className="flex gap-4">
      <div className="w-[300px] flex-shrink-0">
        <ProfileSidebar />
        <TrendsSidebar />
      </div>

      <div className="flex-1 max-w-[600px] bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden">
        <TweetBox />
        
        <div className="divide-y divide-gray-200">
          {DUMMY_TWEETS.map((tweet) => (
            <Tweet key={tweet.id} {...tweet} />
          ))}
        </div>
      </div>
    </div>
  );
}
