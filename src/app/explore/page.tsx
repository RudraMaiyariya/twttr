import SearchBar from '@/components/SearchBar';

export default function ExplorePage() {
  return (
    <div className="bg-white w-full min-h-screen">
      <div className="border-b border-gray-200 px-4 py-3 sticky top-0 bg-white/90 backdrop-blur-md z-10">
        <h1 className="font-bold text-xl">Explore</h1>
      </div>
      
      <div className="p-4 border-b border-gray-100 bg-gray-50">
        <h2 className="text-xl font-bold mb-2">Find your friends</h2>
        <p className="text-gray-500 text-sm">Search for users by name to follow them and see their tweets on your timeline.</p>
      </div>

      <SearchBar />
    </div>
  );
}
