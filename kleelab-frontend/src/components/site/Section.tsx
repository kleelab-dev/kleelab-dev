import { clsx } from 'clsx';
import css from '@/components/site/site.module.css';

/** A flat, full-width field with the standard edge. */
export function Section({
  children,
  className,
  tone = 'paper',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  tone?: 'paper' | 'white' | 'ink' | 'sun' | 'none';
  id?: string;
}) {
  return (
    <section
      id={id}
      className={clsx(
        css.in,
        'py-[clamp(80px,9vw,150px)]',
        tone === 'white' && 'bg-white',
        tone === 'ink' && 'on-ink bg-prussian-deep text-chalk',
        tone === 'sun' && 'bg-sun',
        className,
      )}
    >
      {children}
    </section>
  );
}

/** A headline that stands on its own, with an optional intro beside it on wide screens. */
export function SectionHeading({
  title,
  intro,
  className,
  inverted = false,
}: {
  title: React.ReactNode;
  intro?: React.ReactNode;
  className?: string;
  inverted?: boolean;
}) {
  return (
    <div className={clsx(intro && 'grid gap-x-[clamp(28px,5vw,90px)] gap-y-6 lg:grid-cols-[1.5fr_1fr] lg:items-end', className)}>
      <h2 className={clsx(css.h, 'max-w-[16ch]')}>{title}</h2>
      {intro && <p className={clsx('max-w-[46ch] text-lg leading-relaxed', inverted ? 'text-chalk' : 'text-[var(--soft)]')}>{intro}</p>}
    </div>
  );
}

/**
 * The top of an inner page: a cobalt field where the line comes in under the
 * headline, turns once and leads down into the page. `aside` sits beside the intro.
 */
export function PageHero({
  title,
  intro,
  children,
  aside,
  long = false,
}: {
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  /** For headlines of more than about five words. */
  long?: boolean;
}) {
  return (
    <section className={clsx('on-ink', css.page)}>
      <div className={css.in}>
        <h1 className={clsx(long && css.long)}>{title}</h1>
      </div>
      <div className={css.turn}>
        <div className={clsx(aside && 'grid gap-12 lg:grid-cols-2 lg:gap-16')}>
          <div className="min-w-0">
            {intro && <p className={css.intro}>{intro}</p>}
            {children}
          </div>
          {aside && <div className="min-w-0 text-ink">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
