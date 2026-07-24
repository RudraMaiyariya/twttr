import TweetBox from '@/components/TweetBox';
import InfiniteFeed from '@/components/InfiniteFeed';

export default function Home() {
  return (
    <div className="bg-card-bg w-full">
      <div className="border-b border-border-color px-4 py-3 sticky top-0 bg-header-bg backdrop-blur-md z-10">
        <h1 className="font-bold text-xl text-text-primary">Home</h1>
      </div>
      <TweetBox />
      <InfiniteFeed />
    </div>
  );
}
