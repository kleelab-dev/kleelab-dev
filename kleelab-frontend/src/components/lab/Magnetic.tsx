'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

/**
 * Pulls its child a few pixels toward the pointer, then springs back.
 * Fine pointers only; nothing happens on touch or with reduced motion.
 */
export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const toX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const toY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      toX((event.clientX - (box.left + box.width / 2)) * strength);
      toY((event.clientY - (box.top + box.height / 2)) * strength);
    };
    const leave = () => {
      toX(0);
      toY(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  });

  return (
    <span ref={ref} className="inline-block will-change-transform">
      {children}
    </span>
  );
}
