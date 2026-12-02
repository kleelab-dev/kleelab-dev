'use client';

import { useRef } from 'react';
import { clsx } from 'clsx';

/**
 * A Prussian panel whose blueprint grid only shows where the pointer shines,
 * like reading a print under a desk lamp.
 */
export function Spotlight({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--sx', `${event.clientX - box.left}px`);
    el.style.setProperty('--sy', `${event.clientY - box.top}px`);
  };

  return (
    <div ref={ref} onPointerMove={onMove} className={clsx('relative isolate overflow-hidden', className)}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-70 [background-image:linear-gradient(rgba(127,156,255,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(127,156,255,0.35)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(360px_circle_at_var(--sx,70%)_var(--sy,40%),#000,transparent_75%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-20 [background:radial-gradient(700px_circle_at_var(--sx,70%)_var(--sy,40%),rgba(35,64,232,0.35),transparent_70%)]"
      />
      {children}
    </div>
  );
}
