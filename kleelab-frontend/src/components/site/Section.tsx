import { clsx } from 'clsx';
import { RevealText } from '@/components/lab/RevealText';

/** A full-width band with the standard gutter and max width. `ink` is the deep blueprint blue. */
export function Section({
  children,
  className,
  tone = 'graph',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  tone?: 'graph' | 'white' | 'ink' | 'none';
  id?: string;
}) {
  return (
    <section
      id={id}
      data-header={tone === 'ink' ? 'dark' : undefined}
      className={clsx(
        'px-5 py-24 sm:px-8 sm:py-32',
        tone === 'white' && 'border-y border-ink/10 bg-white',
        tone === 'ink' && 'on-ink bg-prussian-deep text-chalk',
        className,
      )}
    >
      <div className="mx-auto max-w-[1320px]">{children}</div>
    </section>
  );
}

/** The small mono label above a headline. */
export function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={clsx('font-mono text-[11px] uppercase tracking-[0.22em]', dark ? 'text-prussian-line' : 'text-cobalt')}>
      {children}
    </p>
  );
}

/** Label, headline and optional intro, in that order. The headline rises in line by line. */
export function SectionHeading({
  tag,
  title,
  intro,
  className,
  inverted = false,
}: {
  tag: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  className?: string;
  inverted?: boolean;
}) {
  return (
    <div className={clsx('max-w-4xl', className)}>
      <Eyebrow dark={inverted}>{tag}</Eyebrow>
      <RevealText className="mt-6 font-display text-[clamp(2.25rem,4.8vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
        {title}
      </RevealText>
      {intro && (
        <p className={clsx('mt-6 max-w-measure text-lg leading-relaxed', inverted ? 'text-chalk/70' : 'text-muted')}>
          {intro}
        </p>
      )}
    </div>
  );
}

/**
 * Page-top hero for inner pages: a blueprint-blue band under the floating header.
 * With `aside`, the text sits left and the aside (a paper drawing) right from `lg`, below on phones.
 */
export function PageHero({
  tag,
  title,
  intro,
  children,
  aside,
}: {
  tag: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  const text = (
    <>
      <div className="kl-hero-in">
        <Eyebrow dark>{tag}</Eyebrow>
      </div>
      <RevealText
        as="h1"
        immediate
        className={clsx(
          'mt-6 max-w-5xl font-display font-extrabold leading-[0.9] tracking-[-0.05em]',
          aside ? 'text-[clamp(2.6rem,5.6vw,5.25rem)]' : 'text-[clamp(2.75rem,7.4vw,7rem)]',
        )}
      >
        {title}
      </RevealText>
      {intro && (
        <p className="kl-hero-in mt-8 max-w-2xl text-lg leading-relaxed text-chalk/70 sm:text-xl" style={{ animationDelay: '220ms' }}>
          {intro}
        </p>
      )}
      {children && (
        <div className="kl-hero-in" style={{ animationDelay: '300ms' }}>
          {children}
        </div>
      )}
    </>
  );
  return (
    <section
      data-header="dark"
      className="on-ink relative isolate overflow-hidden bg-prussian-deep px-5 pb-20 pt-36 text-chalk sm:px-8 sm:pb-28 sm:pt-44"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-50 [background-image:linear-gradient(rgba(127,156,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(127,156,255,0.14)_1px,transparent_1px)] [background-size:80px_80px] [mask-image:linear-gradient(to_bottom,#000,transparent_95%)]"
      />
      <div
        aria-hidden
        className="absolute -right-40 -top-40 -z-10 h-[38rem] w-[38rem] rounded-full bg-cobalt/30 blur-[120px]"
      />
      <div className="mx-auto max-w-[1320px]">
        {aside ? (
          <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
            <div className="min-w-0">{text}</div>
            <div
              className="kl-hero-in min-w-0 overflow-x-clip text-ink [&>*]:shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]"
              style={{ animationDelay: '320ms' }}
            >
              {aside}
            </div>
          </div>
        ) : (
          text
        )}
      </div>
    </section>
  );
}
