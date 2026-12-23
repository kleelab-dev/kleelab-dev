'use client';

import { useEffect, useRef, useState } from 'react';
import { coil, prefersCalm, toPath } from '@/components/site/line';
import css from '@/components/site/site.module.css';

const ASKS = ['Send photos of the spring cakes', 'Confirm your delivery areas'];
const NOTES = [
  'Two answers will move this into testing.',
  'Thank you. One more and testing can start.',
  'Thank you. Your shop has moved into testing.',
];
const START = 0.42;
const FLOOR = 150;

const doneLine = (x: number) => `M10 ${FLOOR}H${x.toFixed(1)}`;
const looseLine = (x: number) => toPath(coil(x, 1190, FLOOR));

/** An example project on the client dashboard. Answering what we are waiting on moves the line. */
export function DashboardBoard({ stages }: { stages: string[] }) {
  const [answered, setAnswered] = useState([false, false]);
  const trackRef = useRef<SVGSVGElement>(null);
  const progress = useRef(START);
  const count = answered.filter(Boolean).length;
  const goal = START + count * 0.07;

  useEffect(() => {
    const [todo, done] = trackRef.current?.querySelectorAll('path') ?? [];
    const dot = trackRef.current?.querySelector('circle');
    const calm = prefersCalm();
    let frame = 0;
    const step = () => {
      const gap = goal - progress.current;
      progress.current = calm || Math.abs(gap) < 0.001 ? goal : progress.current + gap * 0.07;
      const x = 1200 * progress.current;
      done?.setAttribute('d', doneLine(x));
      todo?.setAttribute('d', looseLine(x));
      dot?.setAttribute('cx', x.toFixed(1));
      if (progress.current !== goal) frame = requestAnimationFrame(step);
    };
    if (progress.current !== goal) frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [goal]);

  const stage = count === ASKS.length ? 3 : 2;

  return (
    <figure className={css.board} aria-label="Example of a client dashboard">
      <header>
        <h3>Online shop for a bakery</h3>
        <p>Example project, going live on 6 March</p>
      </header>
      <div className={css.track}>
        <svg ref={trackRef} viewBox="0 0 1200 210" aria-hidden="true">
          <path className={css.todo} d={looseLine(1200 * START)} />
          <path className={css.done} d={doneLine(1200 * START)} />
          <circle r="15" cx={1200 * START} cy={FLOOR} />
        </svg>
        <ol className={css.names}>
          {stages.map((name, i) => (
            <li key={name} aria-current={i === stage ? 'step' : undefined}>
              {name}
            </li>
          ))}
        </ol>
      </div>
      <div className={css.cols}>
        <div>
          <h4>This week</h4>
          <p className={css.big}>Customers can now choose a collection time at checkout.</p>
          <small>Next, we connect card payments. Try it on your private preview link.</small>
        </div>
        <div>
          <h4>Waiting on you</h4>
          {ASKS.map((ask, i) => (
            <button
              key={ask}
              type="button"
              className={css.ask}
              aria-pressed={answered[i]}
              onClick={() => setAnswered((was) => was.map((value, j) => (j === i ? !value : value)))}
            >
              <i aria-hidden="true" />
              {ask}
            </button>
          ))}
          <p className={css.note} aria-live="polite">
            {NOTES[count]}
          </p>
        </div>
      </div>
    </figure>
  );
}
