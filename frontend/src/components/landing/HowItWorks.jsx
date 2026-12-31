const steps = [
  {
    number: '01',
    title: 'Register your restaurant',
    description:
      'Create your secure owner account in under a minute with your restaurant name, owner details, and email.',
    tag: 'Live Today',
  },
  {
    number: '02',
    title: 'Access your workspace',
    description:
      'Log in to your private owner dashboard—built as a dedicated home for your restaurant tenant.',
    tag: 'Live Today',
  },
  {
    number: '03',
    title: 'Configure menus & tables',
    description:
      'In upcoming releases, build digital menus and map out your dining room tables directly inside TableTap.',
    tag: 'Roadmap',
  },
  {
    number: '04',
    title: 'Streamline table orders',
    description:
      'Deliver fast, accurate table ordering and monitor activity as future ordering and reporting modules go live.',
    tag: 'Roadmap',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-line bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            How It Works
          </p>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            From signup to modern service in four steps
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Start by claiming your restaurant account today. Your workspace stays ready
            as each new TableTap capability arrives.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const isLive = step.tag === 'Live Today';
            return (
              <div
                key={step.number}
                className="relative flex flex-col rounded-2xl border border-line bg-cream/70 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl font-extrabold text-brand-500/90">
                    {step.number}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isLive
                        ? 'bg-sage-50 text-sage-700 ring-1 ring-inset ring-sage-600/20'
                        : 'bg-stone-200/70 text-ink-muted'
                    }`}
                  >
                    {step.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
