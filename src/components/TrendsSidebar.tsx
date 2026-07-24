export default function TrendsSidebar() {
  const trends = [
    '#BTechLife',
    '#Rishab',
    '#FriendStalker',
    '140Characters',
    'Nostalgia'
  ];

  return (
    <div className="bg-card-bg rounded-lg shadow-sm border border-border-color p-4 mt-4">
      <h2 className="font-bold text-text-primary mb-3 text-lg">Trends for you</h2>
      <div className="space-y-2">
        {trends.map((trend) => (
          <div key={trend} className="text-twitter-blue text-sm cursor-pointer hover:underline">
            {trend}
          </div>
        ))}
      </div>
    </div>
  );
}
