'use client';

import { useRef } from 'react';
import { clsx } from 'clsx';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

/**
 * A card that tips toward the pointer in 3D, with a soft light where the
 * pointer is. Still on touch screens and with reduced motion.
 */
export function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      ry((x - 0.5) * 10);
      rx((0.5 - y) * 8);
      el.style.setProperty('--lx', `${x * 100}%`);
      el.style.setProperty('--ly', `${y * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  });

  return (
    <div className="[perspective:1100px]">
      <div
        ref={ref}
        className={clsx(
          'group relative h-full rounded-[1.75rem] border border-ink bg-white [transform-style:preserve-3d]',
          'before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100',
          'before:bg-[radial-gradient(400px_circle_at_var(--lx,50%)_var(--ly,50%),rgba(255,210,63,0.18),transparent_60%)]',
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
