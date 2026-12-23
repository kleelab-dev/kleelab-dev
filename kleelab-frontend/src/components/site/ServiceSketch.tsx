import { clsx } from 'clsx';
import { SERVICE_PATHS } from '@/components/site/line';

/**
 * One service drawn with the one line. `run` lets the line carry on past the
 * drawing to the edge of the page, so the parent section should clip sideways.
 */
export function ServiceSketch({
  slug,
  run,
  className,
}: {
  slug: string;
  run?: 'left' | 'right' | 'both';
  /** Set the text colour here to colour the line. */
  className?: string;
}) {
  let path = SERVICE_PATHS[slug];
  if (!path) return null;
  if (run === 'left' || run === 'both') path = path.replace(/^M0 /, 'M-3000 ');
  if (run === 'right' || run === 'both') path = path.replace(/H340$/, 'H3400');
  return (
    <svg
      viewBox="0 0 340 300"
      className={clsx('sketch block h-auto w-full overflow-visible text-cobalt', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={14}
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}
