import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function CtaSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 text-center shadow-card sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Claim your restaurant&rsquo;s TableTap workspace today
          </h2>
          <p className="mt-4 text-base leading-relaxed text-stone-300">
            Create your owner account in moments and be ready as digital menus, table
            management, ordering, and reporting launch on your dashboard.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Register Restaurant
                <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto bg-white/10 text-white ring-white/20 hover:bg-white/20 hover:text-white active:bg-white/25"
              >
                Login to Account
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
