import { clsx } from 'clsx';

export function Pill({ tone, children, className }: { tone: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', tone, className)}>
      {children}
    </span>
  );
}

/** Progress as a piece of the line: yellow on a cobalt field, cobalt on a light one. */
export function Progress({ done, total, onBlue = false }: { done: number; total: number; onBlue?: boolean }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className={clsx('h-3.5 overflow-hidden rounded-full', onBlue ? 'bg-paper/20' : 'bg-grid')} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Project progress">
        <div className={clsx('h-full rounded-full transition-[width]', onBlue ? 'bg-sun' : 'bg-cobalt')} style={{ width: `${pct}%` }} />
      </div>
      <p className={clsx('mt-2.5 text-sm', onBlue ? 'text-paper' : 'text-muted')}>
        {done} of {total} steps done · {pct}%
      </p>
    </div>
  );
}

export function Panel({ title, note, action, children, className }: { title: string; note?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={clsx('card p-6 sm:p-8', className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
          {note && <p className="mt-1 text-sm text-muted">{note}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
