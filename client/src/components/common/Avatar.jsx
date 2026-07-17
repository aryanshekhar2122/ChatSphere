import useSocket from '../../hooks/useSocket';

export default function Avatar({ user, size = 'md', showStatus = true }) {
  const { onlineUsers } = useSocket();
  const isOnline = user?._id ? onlineUsers.has(user._id) : false;

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl',
  };

  const statusDotSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
    xl: 'w-5 h-5',
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  return (
    <div className="relative inline-block flex-shrink-0">
      {user?.avatar && !user.avatar.includes('default-avatar.png') ? (
        <img
          src={user.avatar}
          alt={user?.name || 'user'}
          className={`${sizeClasses[size]} rounded-full object-cover border border-slate-800`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white bg-blue-600`}
        >
          {initial}
        </div>
      )}

      {showStatus && isOnline && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full bg-[#10B981] ring-2 ring-slate-900 ${statusDotSizes[size]}`}
        />
      )}
    </div>
  );
}
