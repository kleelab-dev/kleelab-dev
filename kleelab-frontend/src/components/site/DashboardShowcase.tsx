'use client';

import { useRef, useState } from 'react';
import { DocumentTextIcon } from '@heroicons/react/24/outline';
import { clsx } from 'clsx';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FEATURES = [
  { title: 'Every step', body: 'The whole plan, from the first call to hand-over. You can see where we are now and what comes next.' },
  { title: 'Updates and messages', body: 'News from us and a place to ask questions. All in one place, not lost in your inbox.' },
  { title: 'Approve with one click', body: 'Approve a design or ask for changes. Every decision is saved, so nobody has to remember.' },
  { title: 'Links and files', body: 'Preview links and documents, shared both ways and easy to find.' },
  { title: 'Extra help when you want it', body: 'Ask us to put it online, host it or look after it, whenever you are ready.' },
];

const STAGES = [
  ['Planning', 'done'],
  ['Design', 'done'],
  ['Build', 'now'],
  ['Testing', 'todo'],
  ['Going live', 'todo'],
  ['Hand-over', 'todo'],
] as const;

/**
 * A large drawing of the client dashboard for the dark band on the home page.
 * It tips up into place as it scrolls in, and each numbered callout lights up
 * when its row in the legend is hovered. Example data only, labelled as such.
 */
export function DashboardShowcase() {
  const scope = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useGSAP(
    () => {
      const el = frame.current;
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        el,
        { rotationX: 24, scale: 0.9, yPercent: 6, transformOrigin: '50% 100%' },
        {
          rotationX: 0,
          scale: 1,
          yPercent: 0,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 30%', scrub: 0.6 },
        },
      );
    },
    { scope },
  );

  /** A numbered callout, matching a row in the legend. */
  const pin = (n: number, className: string) => (
    <span
      aria-hidden
      className={clsx(
        'absolute z-10 grid h-6 w-6 place-items-center rounded-full bg-sun font-mono text-[11px] font-semibold text-ink transition-[transform,box-shadow] duration-300',
        active === n
          ? 'scale-125 shadow-[0_0_0_6px_rgba(255,210,63,0.35)]'
          : 'shadow-[0_0_0_3px_rgba(255,210,63,0.25)]',
        className,
      )}
    >
      {n}
    </span>
  );

  /** The region a callout points at, outlined while its legend row is hovered. */
  const zone = (n: number) =>
    clsx(
      'relative transition-[box-shadow,opacity] duration-300',
      active === n && 'shadow-[0_0_0_2px_#ffd23f]',
      active !== null && active !== n && 'opacity-45',
    );

  return (
    <div ref={scope} className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:items-center lg:gap-16">
      <div className="relative [perspective:1600px]">
        <div aria-hidden className="absolute inset-x-[8%] top-[12%] -z-10 h-3/4 rounded-full bg-cobalt/40 blur-[100px]" />
        <figure
          ref={frame}
          aria-label="Example of the client dashboard"
          className="overflow-hidden rounded-[1.75rem] border border-chalk/15 bg-white text-ink shadow-[0_60px_120px_-40px_rgba(0,0,0,0.85)] will-change-transform"
        >
          <div className="flex items-center gap-2 border-b border-ink/10 bg-paper px-5 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
            <span className="ml-3 truncate rounded-full bg-white px-3 py-1 font-mono text-[10px] text-muted ring-1 ring-ink/10">
              kleelab.com/dashboard · example
            </span>
          </div>
          <div className="grid sm:grid-cols-[176px_1fr]">
            <div className={clsx('border-b border-ink/10 bg-paper/70 p-5 sm:border-b-0 sm:border-r', zone(1))}>
              {pin(1, 'right-3 top-3 sm:-right-3')}
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Stages</p>
              <ol className="mt-4 grid grid-cols-3 gap-x-2 gap-y-2.5 sm:grid-cols-1">
                {STAGES.map(([name, state]) => (
                  <li key={name} className="flex items-center gap-2 text-xs">
                    <span
                      className={clsx(
                        'grid h-4 w-4 shrink-0 place-items-center rounded-full text-[8px]',
                        state === 'done' && 'bg-cobalt text-white',
                        state === 'now' && 'bg-sun shadow-[0_0_0_3px_rgba(255,210,63,0.3)]',
                        state === 'todo' && 'ring-1 ring-inset ring-ink/20',
                      )}
                    >
                      {state === 'done' ? '✓' : ''}
                    </span>
                    <span className={clsx(state === 'now' ? 'font-semibold' : state === 'todo' && 'text-muted')}>
                      {name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="grid gap-4 p-5 sm:p-6">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">PRJ-0142 · build week 2</p>
                  <p className="mt-1 font-display text-xl font-extrabold tracking-tight">Clinic booking system</p>
                </div>
                <span className="font-mono text-xs text-cobalt">42%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
                <div className="h-full w-[42%] rounded-full bg-cobalt" />
              </div>

              <div className={clsx('rounded-2xl p-4 ring-1 ring-ink/10', zone(2))}>
                {pin(2, '-right-2.5 -top-2.5')}
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cobalt">Update · Tuesday</p>
                <p className="mt-1.5 text-sm">Booking pages are on the preview link. Payments go in next.</p>
                <div className="ml-auto mt-3 w-fit rounded-2xl rounded-br-md bg-cobalt-soft px-3 py-1.5 text-xs">
                  Looks great. Can we add Saturday slots?
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className={clsx('rounded-2xl bg-cobalt-soft p-4', zone(3))}>
                  {pin(3, '-left-2.5 -top-2.5')}
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cobalt">Please approve</p>
                  <p className="mt-1.5 text-sm font-medium">Booking pages, round 2</p>
                  <div className="mt-3 flex gap-1.5">
                    <span className="rounded-full bg-cobalt px-3 py-1 text-[11px] font-semibold text-white">Approve</span>
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold ring-1 ring-ink/15">Changes</span>
                  </div>
                </div>
                <div className={clsx('rounded-2xl p-4 ring-1 ring-ink/10', zone(4))}>
                  {pin(4, '-right-2.5 -top-2.5')}
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Files and links</p>
                  <ul className="mt-2 grid gap-1.5 text-xs">
                    <li className="flex items-center gap-1.5">
                      <DocumentTextIcon className="h-3.5 w-3.5 text-cobalt" aria-hidden /> Project plan v2.pdf
                    </li>
                    <li className="flex items-center gap-1.5">
                      <DocumentTextIcon className="h-3.5 w-3.5 text-cobalt" aria-hidden /> Clinic logo.svg
                    </li>
                    <li className="text-cobalt underline underline-offset-2">preview.clinic-booking ↗</li>
                  </ul>
                </div>
              </div>

              <div className={clsx('flex items-center justify-between gap-3 rounded-2xl bg-sun-soft px-4 py-3', zone(5))}>
                {pin(5, '-left-2.5 -top-2.5')}
                <p className="text-xs">
                  <span className="font-semibold">Hosting and monthly care</span> · add any time
                </p>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold ring-1 ring-ink/15">Add</span>
              </div>
            </div>
          </div>
        </figure>
      </div>

      <ol className="divide-y divide-chalk/10 border-y border-chalk/10" onPointerLeave={() => setActive(null)}>
        {FEATURES.map((feature, index) => (
          <li
            key={feature.title}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(index + 1)}
            className={clsx(
              'grid grid-cols-[24px_1fr] gap-5 py-5 transition-opacity duration-300',
              active !== null && active !== index + 1 && 'opacity-45',
            )}
          >
            <span
              className={clsx(
                'mt-0.5 grid h-6 w-6 place-items-center rounded-full font-mono text-[11px] font-semibold transition-colors duration-300',
                active === index + 1 ? 'bg-sun text-ink' : 'text-sun ring-1 ring-inset ring-sun/60',
              )}
            >
              {index + 1}
            </span>
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight text-chalk">{feature.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-chalk/65">{feature.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
