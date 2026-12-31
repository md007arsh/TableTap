import { Check, ChefHat, Smile, UserCheck } from 'lucide-react';

const benefitGroups = [
  {
    icon: UserCheck,
    audience: 'For Restaurant Owners',
    headline: 'Total clarity, less admin overhead',
    points: [
      'One centralized workspace for your entire restaurant operation',
      'Protected owner account with clean, modular architecture',
      'Eliminate recurring print expenses as digital menus roll out',
    ],
  },
  {
    icon: ChefHat,
    audience: 'For Hospitality Staff',
    headline: 'Fewer mix-ups during the rush',
    points: [
      'Clear table-level organization keeps service predictable',
      'Less manual re-entry reduces avoidable order mistakes',
      'More time spent welcoming guests instead of chasing paper slips',
    ],
  },
  {
    icon: Smile,
    audience: 'For Dining Guests',
    headline: 'A smoother experience at every table',
    points: [
      'Always browse accurate, up-to-date menu information',
      'Reduced wait times when seating gets busy',
      'Consistent, modern hospitality that encourages repeat visits',
    ],
  },
];

export function Benefits() {
  return (
    <section
      id="benefits"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
          Benefits
        </p>
        <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Designed for everyone at the table
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">
          When menus and table orders stay connected, owners gain peace of mind, staff
          move faster, and guests enjoy better service.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {benefitGroups.map((group) => {
          const Icon = group.icon;
          return (
            <div
              key={group.audience}
              className="flex flex-col rounded-2xl border border-line bg-surface p-7 shadow-xs"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand-600">
                {group.audience}
              </p>
              <h3 className="mt-1.5 text-xl font-bold text-ink">{group.headline}</h3>
              <ul className="mt-5 space-y-3 text-sm text-ink-muted">
                {group.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-50 text-sage-600">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
