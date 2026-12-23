'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { Service } from '@/content/services';
import { lineWidth, SERVICE_PATHS } from '@/components/site/line';
import css from '@/components/site/site.module.css';

/** The four services, drawn along one running line that comes down out of the hero. */
export function ServiceStrip({ services }: { services: Pick<Service, 'slug' | 'path' | 'name' | 'summary' | 'timeline'>[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const elbowRef = useRef<HTMLDivElement>(null);

  // The elbow has to meet the first drawing exactly, at the same thickness.
  useEffect(() => {
    const section = sectionRef.current;
    const elbow = elbowRef.current;
    if (!section || !elbow) return;
    const fit = () => {
      const paths = section.querySelectorAll<SVGPathElement>('li path');
      const drawing = section.querySelector('li svg')?.getBoundingClientRect();
      if (!drawing?.width) return;
      const line = lineWidth();
      const wide = window.innerWidth > 820;
      paths.forEach((path) => (path.style.strokeWidth = String(wide ? (line / drawing.width) * 340 : 15)));
      if (!wide) return;
      const ground = drawing.top - section.getBoundingClientRect().top + (drawing.height * 290) / 300;
      elbow.style.height = `${ground + line / 2}px`;
      elbow.style.width = `${drawing.left - (elbow.offsetLeft - line / 2) + 6}px`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className={css.serv} aria-labelledby="services-title">
      <div ref={elbowRef} className={css.elbow} aria-hidden="true" />
      <div className={css.in}>
        <h2 id="services-title" className={css.h}>
          From a <span className={css.nowrap}>five-page</span> site to the system that runs your week.
        </h2>
      </div>
      <ul className={css.strip}>
        {services.map((service) => (
          <li key={service.slug}>
            <Link href={`/services/${service.path}`}>
              <svg viewBox="0 0 340 300" aria-hidden="true">
                <path pathLength={1} d={SERVICE_PATHS[service.slug]} />
              </svg>
              <div>
                <h3>{service.name}</h3>
                <p>{service.summary}</p>
                <p className={css.when}>{service.timeline}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
