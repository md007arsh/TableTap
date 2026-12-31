import { Lock } from 'lucide-react';

export function FutureModuleCard({ icon: Icon, title, description, stage }) {
  return (
    <div className="flex flex-col rounded-2xl border border-dashed border-line-strong bg-surface/80 p-6 transition-colors hover:bg-surface">
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-ink-muted">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Planned &middot; {stage}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted flex-1">
        {description}
      </p>

      <div className="mt-5 border-t border-line pt-3.5 text-xs font-medium text-ink-subtle">
        Functionality will be added in a future development stage.
      </div>
    </div>
  );
}
