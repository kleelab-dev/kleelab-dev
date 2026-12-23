import { clsx } from 'clsx';
import { STAGE_PATHS } from '@/components/site/line';

/** One stage of a project, drawn with the one line as it goes from a tangle to a straight run. */
export function StageSketch({ index, run, className }: { index: number; run?: 'left' | 'right'; className?: string }) {
  let path = STAGE_PATHS[index];
  if (!path) return null;
  if (run === 'left') path = path.replace(/^M0[ ,](\d+)/, 'M-3000 $1L0 $1');
  if (run === 'right') path = /H600$/.test(path) ? path.replace(/H600$/, 'H3600') : `${path}H3600`;
  return (
    <svg
      viewBox="0 0 600 420"
      className={clsx('stage-sketch block h-auto w-full overflow-visible text-cobalt', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={18}
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}
