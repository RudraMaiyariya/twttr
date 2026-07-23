export default function ProfileSidebar() {
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-300">
      <div className="h-20 bg-twitter-blue"></div>
      <div className="px-4 pb-4 relative">
        <div className="w-16 h-16 bg-white border-2 border-white rounded -mt-8 mb-2 shadow flex items-center justify-center font-bold text-gray-400">
          Avatar
        </div>
        <h2 className="font-bold text-gray-900 text-lg">Rishab Tanna</h2>
        <p className="text-gray-500 text-sm">@rishaabkya</p>
        
        <div className="flex gap-4 mt-4 border-t border-gray-100 pt-3">
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase">Tweets</div>
            <div className="text-twitter-blue font-bold text-lg">3</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase">Following</div>
            <div className="text-twitter-blue font-bold text-lg">42</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase">Followers</div>
            <div className="text-twitter-blue font-bold text-lg">108</div>
          </div>
        </div>
      </div>
    </div>
  );
}
