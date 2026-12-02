'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Service } from '@/content/services';
import { ServiceSketch } from '@/components/site/ServiceSketch';

/**
 * Services as an index of big rows. Hovering a row floods it with Prussian
 * blue from below, and a small drawing of that service follows the pointer.
 * On touch screens the rows are plain links with the summary underneath.
 */
export function ServiceIndex({ services }: { services: Pick<Service, 'slug' | 'code' | 'name' | 'summary' | 'timeline' | 'path'>[] }) {
  const list = useRef<HTMLUListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  useGSAP(
    () => {
      const el = card.current;
      const host = list.current;
      if (!el || !host || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const toX = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      const toY = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      const move = (event: PointerEvent) => {
        const box = host.getBoundingClientRect();
        toX(event.clientX - box.left);
        toY(event.clientY - box.top);
      };
      host.addEventListener('pointermove', move);
      return () => host.removeEventListener('pointermove', move);
    },
    { scope: list },
  );

  return (
    <div className="relative">
      <ul ref={list} className="relative border-b border-ink" onPointerLeave={() => setHovered(null)}>
        {services.map((service, index) => (
          <li key={service.slug} className="border-t border-ink" onPointerEnter={() => setHovered(index)}>
            <Link
              href={`/services/${service.path}`}
              className="group relative grid grid-cols-[auto_1fr] items-baseline gap-x-5 overflow-hidden py-7 no-underline sm:py-9 lg:grid-cols-[5rem_1fr_auto] lg:gap-x-8"
            >
              <span
                aria-hidden
                className="absolute inset-0 origin-bottom scale-y-0 bg-prussian transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:scale-y-100"
              />
              <span className="relative font-mono text-[11px] uppercase tracking-[0.2em] text-cobalt transition-colors duration-300 group-hover:text-sun lg:pl-4">
                {service.code.replace('SVC-', '')}
              </span>
              <span className="relative">
                <span className="block font-display text-[clamp(2.25rem,6vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink transition-[color,transform] duration-500 [transition-timing-function:var(--ease-out)] group-hover:translate-x-3 group-hover:text-chalk">
                  {service.name}
                </span>
                <span className="mt-3 block max-w-xl text-sm leading-relaxed text-muted transition-colors duration-300 group-hover:text-chalk/70 lg:hidden">
                  {service.summary}
                </span>
              </span>
              <span className="relative col-start-2 mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-colors duration-300 group-hover:text-chalk/80 lg:col-start-auto lg:mt-0 lg:pr-4 lg:text-right">
                {service.timeline.replace(/\.$/, '')}
                <span className="ml-3 inline-block transition-transform duration-500 group-hover:translate-x-1 group-hover:text-sun">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* The floating preview. Decorative: the row already says everything. */}
      <div
        ref={card}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-10 hidden lg:block"
      >
        <div
          className={clsx(
            'w-72 -translate-x-1/2 -translate-y-[115%] rounded-2xl border border-ink bg-paper p-4 shadow-[0_30px_60px_-20px_rgba(6,18,61,0.45)] transition-[opacity,transform] duration-300 [transition-timing-function:var(--ease-out)]',
            hovered === null ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
          )}
        >
          {services.map((service, index) => (
            <div key={service.slug} className={index === hovered ? 'block' : 'hidden'}>
              <ServiceSketch slug={service.slug} />
              <p className="mt-3 text-sm leading-snug text-ink/80">{service.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
