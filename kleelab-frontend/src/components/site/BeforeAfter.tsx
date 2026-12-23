import { clsx } from 'clsx';
import { STAGE_PATHS } from '@/components/site/line';

const THREAD = ['Any update?', 'Re: Re: Fwd: new homepage', 'Re: which version is this?', 'Fwd: Fwd: photos (final v3)'];
const STAGES = ['Planning', 'Design', 'Build', 'Testing'];
const NOW = 2;

/** The same project without a dashboard (a tangle of emails) and with one (a straight run of stages). */
export function BeforeAfter({ className }: { className?: string }) {
  return (
    <figure aria-label="Example: a project without and with a dashboard" className={className}>
      <div aria-hidden className="grid gap-y-20 lg:grid-cols-2">
        <div className="lg:pr-16">
          <p className="font-display text-[length:var(--t-2)] font-semibold tracking-[-0.035em]">Without a dashboard</p>
          <svg viewBox="0 0 600 420" className="my-8 block h-auto w-full overflow-visible text-sky" fill="none" stroke="currentColor" strokeWidth={14}>
            <path d={STAGE_PATHS[0].replace(/^M0[ ,]/, 'M-3000 380L0 ')} />
          </svg>
          <ul className="grid gap-2 text-lg text-[var(--soft)]">
            {THREAD.map((subject, i) => (
              <li key={subject} className={clsx('truncate', i === 1 && 'pl-8', i === 2 && 'pl-3', i === 3 && 'pl-14')}>
                {subject}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col lg:pl-16">
          <p className="font-display text-[length:var(--t-2)] font-semibold tracking-[-0.035em]">With KleeLab</p>
          <ol className="my-8 grid flex-1 content-end gap-7">
            {STAGES.map((stage, i) => (
              <li key={stage} className="grid gap-2">
                <span className={clsx('text-lg font-semibold', i > NOW && 'text-[var(--soft)]')}>
                  {stage}
                  {i === NOW && <span className="text-cobalt"> this week</span>}
                </span>
                <span className="block h-2.5 rounded-full bg-grid">
                  <span className={clsx('block h-full rounded-full bg-cobalt', i < NOW ? 'w-full' : i === NOW ? 'w-3/5' : 'w-0')} />
                </span>
              </li>
            ))}
          </ol>
          <p className="bg-sun px-6 py-5 text-lg font-semibold">Waiting for you: approve the homepage design</p>
        </div>
      </div>
    </figure>
  );
}
