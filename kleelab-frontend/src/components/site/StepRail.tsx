import { clsx } from 'clsx';

/** Steps in order, joined by the line. The last one is where the project starts moving. */
export function StepRail({ steps, className }: { steps: string[]; className?: string }) {
  return (
    <ol className={clsx('grid', className)}>
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={step} className="relative flex gap-6 pb-8 last:pb-0">
            {!last && <span aria-hidden className="absolute bottom-[-10px] left-[7px] top-[10px] w-2 bg-cobalt" />}
            <span aria-hidden className={clsx('relative mt-0.5 h-[22px] w-[22px] shrink-0 rounded-full border-[6px] border-cobalt', last ? 'bg-sun' : 'bg-white')} />
            <span className="min-w-0 text-lg leading-snug">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
