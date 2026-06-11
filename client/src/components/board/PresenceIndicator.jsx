export default function PresenceIndicator({ activeUsers }) {
  if (!activeUsers || activeUsers.length === 0) return null;

  const colors = [
    'bg-indigo-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-red-500',
  ];

  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-400 text-xs hidden md:block">Online:</span>
      <div className="flex -space-x-2">
        {activeUsers.slice(0, 5).map((user, index) => (
          <div
            key={user._id || index}
            className={`relative w-8 h-8 ${colors[index % colors.length]} rounded-full border-2 border-[#1e293b] flex items-center justify-center`}
            title={user.name}
          >
            <span className="text-white text-xs font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </span>
            {/* Online dot */}
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border border-[#1e293b]" />
          </div>
        ))}
        {activeUsers.length > 5 && (
          <div className="w-8 h-8 bg-slate-600 rounded-full border-2 border-[#1e293b] flex items-center justify-center">
            <span className="text-white text-xs font-bold">+{activeUsers.length - 5}</span>
          </div>
        )}
      </div>
      <span className="text-slate-500 text-xs">
        {activeUsers.length} viewing
      </span>
    </div>
  );
}