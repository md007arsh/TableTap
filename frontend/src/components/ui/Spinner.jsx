export function Spinner({ fullScreen = false, label = 'Loading...' }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className="h-8 w-8 animate-spin rounded-full border-3 border-brand-200 border-t-brand-500"
        role="status"
        aria-label={label}
      />
      <p className="text-sm font-medium text-ink-muted">{label}</p>
    </div>
  );

  if (!fullScreen) return spinner;

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-cream">
      {spinner}
    </div>
  );
}
