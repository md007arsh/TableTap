import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line/70">
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_78%)]" />
      <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[640px] -translate-x-1/2 rounded-full bg-brand-200/35 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Early Access &middot; Owner Onboarding Now Open
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
            Modern restaurant ordering, built for{' '}
            <span className="text-brand-500">effortless service.</span>
          </h1>

          <p className="mx-auto max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg lg:mx-0">
            TableTap is an all-in-one SaaS platform helping restaurants bring their
            digital menus, table service, and customer orders together in one calm,
            organized workspace.
          </p>

          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row lg:justify-start">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Register Restaurant
                <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Owner Login
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-ink-subtle lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-sage-600" aria-hidden="true" />
              Dedicated restaurant workspace
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-sage-600" aria-hidden="true" />
              Secure owner authentication
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-lg">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">TableTap Workspace</p>
                    <p className="text-xs text-ink-subtle">Platform vision preview</p>
                  </div>
                </div>
                <span className="rounded-full bg-sage-50 px-2.5 py-1 text-[11px] font-semibold text-sage-700 ring-1 ring-inset ring-sage-600/15">
                  Multi-Tenant Ready
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-cream/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    <BookOpenCheck className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                    Digital Menus
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink">
                    Always current, always clear
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Update items and descriptions once instead of reprinting paper menus.
                  </p>
                  <span className="mt-3 inline-block rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-ink-subtle ring-1 ring-line">
                    Coming soon
                  </span>
                </div>

                <div className="rounded-xl border border-line bg-cream/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    <ClipboardList className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                    Table Orders
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink">
                    Smooth dining room flow
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Coordinate table-level requests accurately during peak lunch and dinner hours.
                  </p>
                  <span className="mt-3 inline-block rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-ink-subtle ring-1 ring-line">
                    Coming soon
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-stone-50/70 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-ink">Phase 1 Available Today</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Reserve your restaurant account and securely access your owner dashboard.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold text-white">
                    Live Now
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
