export default function Tweet({
  author,
  handle,
  time,
  content,
}: {
  author: string;
  handle: string;
  time: string;
  content: string;
}) {
  return (
    <div className="p-4 border-b border-gray-200 hover:bg-gray-50 flex gap-3">
      <div className="w-12 h-12 bg-gray-300 rounded overflow-hidden flex-shrink-0">
        {/* Placeholder for classic square avatar */}
        <div className="w-full h-full bg-twitter-blue/20"></div>
      </div>
      <div className="flex-1">
        <div className="flex items-baseline gap-1 mb-1">
          <span className="font-bold text-gray-900">{author}</span>
          <span className="text-sm text-gray-500">@{handle}</span>
        </div>
        <p className="text-gray-800 text-[15px] leading-snug">{content}</p>
        <div className="flex gap-4 mt-2 text-xs text-gray-400">
          <span>{time}</span>
          <span className="hover:text-twitter-blue cursor-pointer">Favorite</span>
          <span className="hover:text-green-500 cursor-pointer">Retweet</span>
          <span className="hover:text-twitter-blue cursor-pointer">Reply</span>
        </div>
      </div>
    </div>
  );
}
