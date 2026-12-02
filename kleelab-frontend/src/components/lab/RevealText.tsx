'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

type Tag = 'h1' | 'h2' | 'h3' | 'p';

/**
 * Headline that rises into view line by line from behind a mask as it
 * scrolls in. Re-splits on resize so lines stay true. Plain text with
 * reduced motion.
 */
export function RevealText({
  as: Component = 'h2',
  children,
  className,
  delay = 0,
  immediate = false,
}: {
  as?: Tag;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Play on load instead of on scroll (for the hero). */
  immediate?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115,
            rotate: 2,
            duration: 1.15,
            ease: 'expo.out',
            stagger: 0.09,
            delay,
            scrollTrigger: immediate ? undefined : { trigger: el, start: 'top 88%', once: true },
          }),
      });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  );
}
