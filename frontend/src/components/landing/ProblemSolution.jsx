import { Clock, FileWarning, Layers } from 'lucide-react';

const challenges = [
  {
    icon: FileWarning,
    title: 'Outdated paper menus',
    description:
      'Price tweaks, sold-out dishes, and seasonal specials quickly leave printed menus inaccurate and costly to replace.',
  },
  {
    icon: Clock,
    title: 'Slow peak-hour ordering',
    description:
      'Waiting for a free server to take orders or bring updates stretches table turn times and frustrates hungry guests.',
  },
  {
    icon: Layers,
    title: 'Fragmented daily tools',
    description:
      'Managing menus, dining tables, and service records in separate spreadsheets creates unnecessary friction for owners.',
  },
];

export function ProblemSolution() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
          Why TableTap
        </p>
        <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Hospitality deserves simpler operations
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">
          Running a restaurant is demanding enough. TableTap is designed to replace
          paper bottlenecks and scattered tools with a single platform tailored to how
          modern dining rooms work.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {challenges.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-line bg-surface p-6 shadow-xs transition-shadow hover:shadow-soft"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
