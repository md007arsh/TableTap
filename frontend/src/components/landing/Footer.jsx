import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo.jsx';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <Logo size="sm" />
            <p className="text-sm leading-relaxed text-ink-muted">
              A modern multi-restaurant SaaS platform built to streamline digital menus, table ordering, and daily hospitality operations.
            </p>
            <p className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Version 0.1 &mdash; Foundation &amp; Owner Onboarding
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
                Platform
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
                <li>
                  <a href="#features" className="hover:text-ink transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="hover:text-ink transition-colors">
                    Benefits
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-ink transition-colors">
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
                Get Started
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
                <li>
                  <Link to="/register" className="hover:text-ink transition-colors">
                    Register Restaurant
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-ink transition-colors">
                    Owner Login
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-subtle sm:flex-row">
          <p>&copy; {year} TableTap. All rights reserved.</p>
          <p>Built for independent restaurants and growing hospitality groups.</p>
        </div>
      </div>
    </footer>
  );
}
