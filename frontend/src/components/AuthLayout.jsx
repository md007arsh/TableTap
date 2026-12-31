import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Logo } from './ui/Logo.jsx';

const highlights = [
  'Isolated workspace dedicated to your restaurant',
  'Encrypted passwords and secure HttpOnly session cookies',
  'Modular foundation ready for menus, tables, and orders',
];

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-ink p-12 text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" />

        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-2.5 select-none">
            <span className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm">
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
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Table<span className="text-brand-400">Tap</span>
            </span>
          </Link>
        </div>

        <div className="relative space-y-6">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">
            One calm workspace to modernize your restaurant.
          </h2>
          <p className="text-sm leading-relaxed text-stone-300">
            Start by setting up your owner account today. Your workspace is prepared for
            upcoming digital menu, table, and ordering modules.
          </p>
          <ul className="space-y-3 pt-2">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-stone-200">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand-400" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs text-stone-400">
          TableTap Platform &middot; Initial Release v0.1
        </div>
      </div>

      <div className="flex min-h-screen flex-col lg:col-span-7">
        <div className="flex items-center justify-between px-4 py-5 sm:px-8">
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted hover:bg-stone-200/60 hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-8">
          <div className="w-full max-w-md space-y-6">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm leading-relaxed text-ink-muted">{subtitle}</p>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-8">
              {children}
            </div>

            {footer && <div className="text-center text-sm text-ink-muted">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
