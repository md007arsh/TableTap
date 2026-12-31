import { Loader2 } from 'lucide-react';

const variantStyles = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 shadow-sm shadow-brand-500/20 ring-1 ring-inset ring-brand-600/15',
  secondary:
    'bg-surface text-ink hover:bg-stone-50 active:bg-stone-100 ring-1 ring-inset ring-line-strong shadow-xs',
  dark:
    'bg-ink text-white hover:bg-zinc-800 active:bg-zinc-900 shadow-sm',
  ghost:
    'bg-transparent text-ink-muted hover:text-ink hover:bg-stone-200/50',
};

const sizeStyles = {
  sm: 'px-3.5 py-2 text-sm rounded-lg gap-1.5',
  md: 'px-4.5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base rounded-xl gap-2.5',
};

export function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 focus-visible:ring-offset-2 ${variantStyles[variant] || variantStyles.primary} ${sizeStyles[size] || sizeStyles.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
