export default function Spinner({ size = 'md', color = 'indigo' }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  const colorClasses = {
    indigo: 'border-t-indigo-600 border-indigo-200 dark:border-t-indigo-400 dark:border-indigo-950',
    white: 'border-t-white border-white/20',
    slate: 'border-t-slate-600 border-slate-200 dark:border-t-slate-400 dark:border-slate-800',
  };

  return (
    <div
      className={`animate-spin rounded-full border-solid ${sizeClasses[size]} ${colorClasses[color]}`}
      role="status"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}
