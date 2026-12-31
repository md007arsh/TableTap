import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const styles = {
  error: 'bg-red-50 border-red-200 text-red-800',
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  info: 'bg-amber-50 border-amber-200 text-amber-900',
};

const icons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export function Alert({ variant = 'error', title, children, className = '' }) {
  const Icon = icons[variant] || AlertCircle;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${styles[variant] || styles.error} ${className}`}
    >
      <Icon className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
