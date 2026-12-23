import { clsx } from 'clsx';

const LINES = [
  { item: 'Planning and page map', weeks: 'Week 1' },
  { item: 'Design for phone and desktop', weeks: 'Weeks 2–3' },
  { item: 'Build, with a weekly preview', weeks: 'Weeks 3–5' },
  { item: 'Testing and going live', weeks: 'Week 6' },
];

/** An example of the written plan a client approves before work starts. Dates only, never prices. */
export function QuoteMock({ size = 'lg', className }: { size?: 'sm' | 'lg'; className?: string }) {
  const small = size === 'sm';
  return (
    <figure aria-label="Example of the written plan you get" className={className}>
      <div aria-hidden className={clsx('bg-sun text-ink', small ? 'rounded-tl-[44px] p-6 pt-8' : 'rounded-tl-[var(--curve)] p-7 pt-12 sm:p-12')}>
        <p className={clsx('font-display font-semibold leading-none tracking-[-0.035em]', small ? 'text-2xl' : 'text-[length:var(--t-2)]')}>A new website</p>
        <p className="mt-2 text-sm">Example of a written plan</p>
        <ul className={clsx('grid', small ? 'gap-2.5 py-6 text-sm' : 'gap-4 py-10 text-lg')}>
          {LINES.map((line) => (
            <li key={line.item} className="flex items-baseline justify-between gap-4">
              <span className="min-w-0">{line.item}</span>
              <span className="shrink-0 text-sm font-semibold">{line.weeks}</span>
            </li>
          ))}
        </ul>
        <p className={clsx('font-display font-semibold leading-tight', small ? 'text-lg' : 'text-2xl')}>Fixed price, agreed before work starts</p>
        <span className={clsx('block bg-ink', small ? 'mt-8 h-[3px]' : 'mt-14 h-1')} />
        <p className="mt-2 text-sm">Your approval</p>
      </div>
    </figure>
  );
}
