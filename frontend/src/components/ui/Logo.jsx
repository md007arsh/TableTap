import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md', showWordmark = true }) {
  const dimensions = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-10 w-10' : 'h-9 w-9';
  const textClass = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${dimensions} inline-flex items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm ring-1 ring-brand-600/20`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 10h16" />
          <path d="M6 10v9" />
          <path d="M18 10v9" />
          <path d="M9 10a3 3 0 0 1 6 0" />
          <circle cx="12" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {showWordmark && (
        <span className={`font-display font-bold tracking-tight text-ink ${textClass}`}>
          Table<span className="text-brand-500">Tap</span>
        </span>
      )}
    </span>
  );

  if (!to) return content;

  return (
    <Link to={to} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 rounded-lg">
      {content}
    </Link>
  );
}
