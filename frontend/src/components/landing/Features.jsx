import {
  BookOpen,
  Building2,
  ClipboardCheck,
  LayoutGrid,
  Lock,
  TrendingUp,
} from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: 'Digital Menu Management',
    description:
      'Organize dishes, categories, and availability in one clean digital catalog ready for diners to browse anytime.',
    status: 'Upcoming Module',
  },
  {
    icon: LayoutGrid,
    title: 'Table Organization',
    description:
      'Structure your dining floor logically so every table connects directly to accurate, organized service.',
    status: 'Upcoming Module',
  },
  {
    icon: ClipboardCheck,
    title: 'Streamlined Table Orders',
    description:
      'Reduce order mix-ups by channeling guest selections cleanly from the table into your restaurant workflow.',
    status: 'Upcoming Module',
  },
  {
    icon: Building2,
    title: 'Multi-Restaurant Workspaces',
    description:
      'Every restaurant operates inside its own isolated workspace with dedicated owner access and clean data separation.',
    status: 'Available Now',
  },
  {
    icon: Lock,
    title: 'Secure Owner Authentication',
    description:
      'Industry-standard password hashing, validated onboarding, and protected session-based routes safeguard your account.',
    status: 'Available Now',
  },
  {
    icon: TrendingUp,
    title: 'Operational Reporting',
    description:
      'Gain clarity into service activity and dining performance as your restaurant grows on the platform.',
    status: 'Upcoming Module',
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="border-y border-line bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            Platform Capabilities
          </p>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Everything built around your dining room
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            TableTap is rolling out in focused stages. Owner onboarding and secure
            workspaces are live today, paving the way for complete menu and table order
            management.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            const isLive = feature.status === 'Available Now';
            return (
              <div
                key={feature.title}
                className="group flex flex-col rounded-2xl border border-line bg-cream/60 p-6 transition-all hover:border-line-strong hover:bg-surface hover:shadow-soft"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-brand-600 ring-1 ring-line group-hover:bg-brand-50 group-hover:ring-brand-200 transition-colors">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      isLive
                        ? 'bg-sage-50 text-sage-700 ring-1 ring-inset ring-sage-600/20'
                        : 'bg-stone-100 text-ink-subtle'
                    }`}
                  >
                    {feature.status}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
