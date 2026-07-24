import SearchBar from '@/components/SearchBar';

export default function ExplorePage() {
  return (
    <div className="bg-card-bg w-full min-h-screen">
      <div className="border-b border-border-color px-4 py-3 sticky top-0 bg-header-bg backdrop-blur-md z-10">
        <h1 className="font-bold text-xl text-text-primary">Explore</h1>
      </div>
      
      <div className="p-4 border-b border-border-color-light bg-card-bg-secondary">
        <h2 className="text-xl font-bold mb-2 text-text-primary">Find your friends</h2>
        <p className="text-text-secondary text-sm">Search for users by name to follow them and see their tweets on your timeline.</p>
      </div>

      <SearchBar />
    </div>
  );
}
