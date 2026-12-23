import { clsx } from 'clsx';

const ROWS = [
  { item: 'Updates', note: 'Software and plugins brought up to date' },
  { item: 'Checks', note: 'Everything is running as it should' },
  { item: 'Fixes', note: 'Nothing needed fixing this month' },
  { item: 'Changes you asked for', note: 'New opening hours on the contact page' },
];

/** An example of the short monthly report a care plan sends. No uptime or speed figures. */
export function CareReportMock({ className }: { className?: string }) {
  return (
    <figure aria-label="Example of a monthly care report" className={className}>
      <div aria-hidden className={clsx('rounded-tl-[var(--curve)] bg-cobalt p-7 pt-12 text-paper sm:p-12')}>
        <p className="font-display text-[length:var(--t-2)] font-semibold leading-none tracking-[-0.035em]">This month on your site</p>
        <p className="mt-2 text-sm">Example of a monthly report</p>
        <ul className="mt-10 grid gap-6">
          {ROWS.map((row) => (
            <li key={row.item} className="flex items-center justify-between gap-6">
              <span className="min-w-0">
                <span className="block text-lg font-semibold">{row.item}</span>
                <span className="block text-sm">{row.note}</span>
              </span>
              <span className="h-2 w-14 shrink-0 rounded-full bg-sun" />
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-[40ch] leading-relaxed">
          A quiet month. Next month we would like to tidy up old images so pages load a little faster.
        </p>
      </div>
    </figure>
  );
}
