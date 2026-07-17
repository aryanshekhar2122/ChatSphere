import Spinner from './Spinner';

export default function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  isLoading = false,
  className = '',
}) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-60 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#3B82F6] hover:bg-[#2563EB] text-white focus:ring-[#3B82F6] shadow-sm',
    success: 'bg-[#10B981] hover:bg-[#059669] text-white focus:ring-[#10B981] shadow-sm',
    secondary: 'bg-slate-800 hover:bg-slate-700 text-slate-200 focus:ring-slate-600',
    danger: 'bg-[#EF4444] hover:bg-[#DC2626] text-white focus:ring-[#EF4444] shadow-sm',
    outline: 'border border-slate-700 hover:bg-slate-800 text-slate-300 focus:ring-slate-600',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <Spinner size="sm" color="white" />
          Processing...
        </span>
      ) : (
        children
      )}
    </button>
  );
}
