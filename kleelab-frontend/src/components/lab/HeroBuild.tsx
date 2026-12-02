'use client';

import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { clsx } from 'clsx';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { processStages } from '@/content/site';
import { AskButton } from '@/components/site/AskButton';
import { buildState, stageAt, INTRO_END, STAGES_END, STAGE_COUNT } from './buildState';
import { Magnetic } from './Magnetic';
import { RevealText } from './RevealText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BuildScene = dynamic(() => import('./BuildScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-prussian-deep" />,
});

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The hero and the six stages, over one WebGL scene. The wrapper is tall;
 * the viewport inside it is sticky, and scroll progress through the wrapper
 * drives both the 3D build and which stage the copy is on.
 */
export function HeroBuild() {
  const wrap = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(-1); // -1 while still in the hero
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: wrap.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const p = self.progress;
          buildState.progress = p;
          const next = p < INTRO_END * 0.8 ? -1 : Math.min(STAGE_COUNT - 1, Math.floor(stageAt(p)));
          setStage((prev) => (prev === next ? prev : next));
          const finished = p > STAGES_END + 0.02;
          setDone((prev) => (prev === finished ? prev : finished));
        },
      });

      // The hero copy drifts up and fades as the build takes over.
      gsap.to('[data-hero-copy]', {
        yPercent: -18,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 0.55}`,
          scrub: true,
        },
      });

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.from('[data-hero-fade]', { autoAlpha: 0, y: 24, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.45 });
        gsap.fromTo(
          '[data-underline] path',
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.1, ease: 'expo.inOut', delay: 0.9 },
        );
      }
    },
    { scope: wrap },
  );

  return (
    <div ref={wrap} data-header="dark" className="on-ink relative h-[640vh] bg-prussian-deep text-chalk">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <BuildScene />

        {/* Legibility: a quiet wash behind the copy, stronger on phones where copy sits over the scene. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-prussian-deep from-30% via-prussian-deep/75 via-55% to-transparent lg:bg-gradient-to-r lg:from-prussian-deep/80 lg:via-prussian-deep/10 lg:from-0% lg:via-50%"
        />

        {/* ---------- Hero ---------- */}
        <section
          data-hero-copy
          aria-label="Introduction"
          className="absolute inset-0 mx-auto flex max-w-[1320px] flex-col justify-end px-5 pb-[max(5rem,10svh)] sm:px-8 lg:justify-center lg:pb-0"
        >
          <p data-hero-fade className="font-mono text-[11px] uppercase tracking-[0.22em] text-prussian-line">
            Websites · shops · apps · systems
          </p>
          <RevealText
            as="h1"
            immediate
            delay={0.1}
            className="mt-4 font-display text-[clamp(2.6rem,9.2vw,9.5rem)] sm:mt-5 font-extrabold leading-[0.86] tracking-[-0.055em]"
          >
            <span className="block">
              We build it.
            </span>
            <span className="block text-prussian-line">
              You see
            </span>
            <span className="relative inline-block">
              every step.
              <svg
                data-underline
                aria-hidden
                viewBox="0 0 400 24"
                preserveAspectRatio="none"
                className="absolute -bottom-[0.06em] left-0 h-[0.14em] w-full overflow-visible"
              >
                <path
                  d="M2 15 C 90 6, 190 22, 280 11 S 380 8, 398 13"
                  pathLength={1}
                  fill="none"
                  stroke="#ffd23f"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray="1"
                />
              </svg>
            </span>
          </RevealText>
          <p data-hero-fade className="mt-5 max-w-[34rem] text-base leading-relaxed text-chalk/75 sm:mt-8 sm:text-xl">
            Tell us what you need. We design it, build it and put it online. You follow along on your own dashboard,
            and when it is finished, it is all yours.
          </p>
          <div data-hero-fade className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9">
            <Magnetic>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-3 rounded-full bg-sun py-1.5 pl-5 pr-1.5 font-semibold sm:py-2 sm:pl-6 sm:pr-2 text-ink no-underline transition-transform"
              >
                Start a project
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-sun transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:rotate-[-45deg]">
                  →
                </span>
              </Link>
            </Magnetic>
            <Link
              href="/book"
              className="rounded-full border border-chalk/30 px-5 py-3 font-semibold text-chalk sm:px-6 sm:py-3.5 no-underline transition-colors hover:border-chalk hover:bg-chalk hover:text-ink"
            >
              Book a free call
            </Link>
            <AskButton
              variant="ghost"
              className="hidden !text-chalk/70 underline sm:inline-flex decoration-chalk/30 underline-offset-4 hover:!bg-transparent hover:!text-chalk"
            >
              or ask a quick question
            </AskButton>
          </div>
          <div
            data-hero-fade
            className="absolute bottom-6 left-5 hidden items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-chalk/55 sm:left-8 lg:flex"
          >
            <span className="relative block h-10 w-px overflow-hidden bg-chalk/20">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[lab-drip_1.8s_var(--ease-in-out)_infinite] bg-sun" />
            </span>
            Scroll to watch a project get built
          </div>
        </section>

        {/* ---------- The six stages ---------- */}
        <section
          aria-label="How we build, in six stages"
          className={clsx(
            'absolute inset-0 mx-auto flex max-w-[1320px] flex-col justify-end px-5 pb-10 transition-opacity duration-700 sm:px-8 lg:justify-center lg:pb-0',
            stage < 0 ? 'pointer-events-none opacity-0' : 'opacity-100',
          )}
        >
          <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-prussian-line">
            <span>
              Stage <span className="text-sun">{pad(Math.max(stage, 0) + 1)}</span> / {pad(STAGE_COUNT)}
            </span>
            <span className="flex gap-1.5" aria-hidden>
              {processStages.map((s, i) => (
                <span
                  key={s.name}
                  className={clsx(
                    'h-[3px] w-6 rounded-full transition-colors duration-500 sm:w-9',
                    i < stage || done ? 'bg-chalk/80' : i === stage ? 'bg-sun' : 'bg-chalk/15',
                  )}
                />
              ))}
            </span>
          </div>

          <ol className="relative mt-6 grid min-h-[17rem] sm:min-h-[19rem] lg:max-w-[34rem]">
            {processStages.map((s, i) => {
              const active = i === Math.max(stage, 0);
              return (
                <li
                  key={s.name}
                  aria-current={active ? 'step' : undefined}
                  className={clsx(
                    'col-start-1 row-start-1 transition-[opacity,transform,filter] duration-700 [transition-timing-function:var(--ease-out)]',
                    active ? 'translate-y-0 opacity-100 blur-0' : 'pointer-events-none translate-y-6 opacity-0 blur-[6px]',
                  )}
                >
                  <h2 className="font-display text-[clamp(3rem,7vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
                    {s.name}
                    <span className="text-sun">.</span>
                  </h2>
                  <p className="mt-5 text-base leading-relaxed text-chalk/75 sm:text-lg">{s.detail}</p>
                  <p className="mt-6 inline-flex items-start gap-3 rounded-2xl border border-chalk/15 bg-chalk/[0.04] px-4 py-3 text-sm text-chalk/90 backdrop-blur-sm">
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-sun">Your part</span>
                    {s.youDo}
                  </p>
                </li>
              );
            })}
          </ol>

          <p
            className={clsx(
              'absolute right-5 top-24 hidden font-mono text-[11px] uppercase tracking-[0.2em] text-chalk/50 transition-opacity duration-700 sm:right-8 lg:block',
              done ? 'opacity-100' : 'opacity-0',
            )}
          >
            Fig. 1 · One project, six layers, all yours
          </p>
        </section>
      </div>
    </div>
  );
}
