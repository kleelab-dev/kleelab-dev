'use client';

import { clsx } from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { clamp, N, prefersCalm, sample, smooth, soften, STAGE_PATHS, toPath, type Point } from '@/components/site/line';
import css from '@/components/site/site.module.css';

interface Stage {
  name: string;
  short: string;
  youDo: string;
}

/** Scroll distance is split so the last stage holds for a moment before the page moves on. */
const SPAN = 5.4;

/** One project from tangle to finished: the same line is redrawn for each of the six stages as you scroll. */
export function StageStory({ stages }: { stages: Stage[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    if (!section || !path) return;
    const calm = prefersCalm();
    const shapes = STAGE_PATHS.map((d, i) => (i ? sample(d) : soften(sample(d), 4)));
    let shown = 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const i = Math.min(4, Math.floor(shown));
      const t = smooth(clamp(shown - i));
      const [a, b] = [shapes[i], shapes[i + 1]];
      let p = a.map((q, j): Point => [q[0] + (b[j][0] - q[0]) * t, q[1] + (b[j][1] - q[1]) * t]);
      const round = 28 * t * (1 - t);
      if (round > 0.4) p = soften(p, round);
      path.setAttribute('d', toPath([[-1600, p[0][1]], ...p, [2200, p[N - 1][1]]]));
      setCurrent(Math.round(i + t));
    };
    const follow = (now: number) => {
      const dt = last ? Math.min(100, now - last) : 16;
      last = now;
      const top = section.getBoundingClientRect().top;
      const target = Math.round(clamp((-top / (section.offsetHeight - window.innerHeight)) * SPAN, 0, 5));
      const gap = target - shown;
      shown = calm || Math.abs(gap) < 0.004 ? target : shown + gap * (1 - Math.exp(-dt / 150));
      draw();
      if (shown !== target) frame = requestAnimationFrame(follow);
      else frame = last = 0;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(follow);
    };
    draw();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const show = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((section.offsetHeight - window.innerHeight) * (index + 0.2)) / SPAN });
  };

  return (
    <section ref={sectionRef} className={clsx('on-ink', css.steps)} aria-labelledby="stages-title">
      <div className={css.stick}>
        <div className={clsx(css.tabs, css.in)}>
          <h2 id="stages-title">One project, six stages</h2>
          {stages.map((stage, i) => (
            <button key={stage.name} type="button" aria-current={i === current ? 'step' : undefined} onClick={() => show(i)}>
              {stage.name}
            </button>
          ))}
        </div>
        <div className={css.draw}>
          <svg viewBox="0 0 600 440" aria-hidden="true">
            <path ref={pathRef} d={STAGE_PATHS[0]} />
          </svg>
        </div>
        <div className={css.in}>
          {stages.map((stage, i) => (
            <div key={stage.name} className={css.stage} hidden={i !== current}>
              <h3>{stage.name}</h3>
              <p>{stage.short}</p>
              <p>Your part: {stage.youDo}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
