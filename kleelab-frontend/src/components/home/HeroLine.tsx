'use client';

import Link from 'next/link';
import { clsx } from 'clsx';
import { useEffect, useRef } from 'react';
import { buttonClass } from '@/components/ui/Button';
import { clamp, curve, lineWidth, prefersCalm, sample, smooth, soften, toPath, type Point } from '@/components/site/line';
import css from '@/components/site/site.module.css';

/** Points along the opening rope, and how far down the header and its menu button reach. */
const M = 1100;
const NAV_BOTTOM = 88;
const MENU_BOTTOM = 66;

type Part = { from: number; to: number; casing: SVGPathElement | null; line: SVGPathElement };
/** x, y, and how far the pointer has pushed the point. */
type Loose = [number, number, number, number];

const arc = (x: number, y: number, r: number, from: number, to: number): Point[] => {
  const n = Math.round(Math.abs(to - from) / 20);
  return Array.from({ length: n + 1 }, (_, i) => {
    const q = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [x + r * Math.cos(q), y + r * Math.sin(q)];
  });
};

/** A curl on the line at height g: it rises, goes round once and comes back down across itself. */
const curl = (x: number, g: number, r: number, d: 1 | -1): Point[] => [
  [x - d * r * 1.5, g],
  [x - d * r * 0.8, g - r * 0.02],
  ...arc(0, 0, r, 48, -228).map(([u, v]): Point => [x + d * u, g - r * 1.62 + v]),
  [x + d * r * 0.8, g - r * 0.02],
  [x + d * r * 1.5, g],
];

/** Where the rope goes, worked out from where the words really are. */
function route(hero: HTMLElement, W: number, H: number, lw: number): Point[] {
  const box = hero.getBoundingClientRect();
  const h1 = hero.querySelector('h1')!;
  const lead = hero.querySelector('p')!;
  const lines = [...h1.querySelectorAll('span')];
  const sp = lines.map((el) => el.getBoundingClientRect());
  const style = getComputedStyle(h1);
  const gx = parseFloat(style.paddingLeft);

  if (W <= 820) {
    const y0 = sp[0].top - box.top;
    const yh = sp[2].bottom - sp[0].top;
    const B = lead.getBoundingClientRect().top - box.top - lw / 2 - 22;
    const r1 = Math.max(13, Math.min(W * 0.08, 56, (y0 - MENU_BOTTOM - lw - 2) / 2.62));
    const x1 = W - lw - r1 * 1.45;
    const y1 = y0 - lw * 0.3;
    const g1 = y0 + yh * 0.345;
    const g2 = y0 + yh * 0.675;
    const rl = (g2 - g1) / 2;
    const rr = (B - g2) / 2;
    const xr = W - lw - rr;
    const r2 = Math.max(14, Math.min(W * 0.08, 56, (B - y0 - yh * 1.03 - lw * 0.5) / 2.62));
    const c = Math.min(60, W * 0.14);
    return [
      [W + 90, y1 - r1 * 1.5], [W + 40, y1 - r1 * 0.7], ...curl(x1, y1, r1, -1),
      [W * 0.55, y0 + yh * 0.13], [W * 0.4, g1 - yh * 0.03], [W * 0.27, g1], ...arc(gx + rl, g1 + rl, rl, -90, -270),
      [W * 0.4, g2], [W * 0.6, g2], ...arc(xr, g2 + rr, rr, -90, 90), ...curl(W * 0.64, B, r2, -1),
      [W * 0.36, B], ...arc(gx + c, B + c, c, -90, -180), [gx, B + c + 60], [gx, H * 0.9], [gx, H + 30],
    ];
  }

  // Wide screens: the rope runs in the gaps between the lines of type.
  const fs = parseFloat(style.fontSize);
  const probe = document.createElement('i');
  probe.style.cssText = 'display:inline-block;width:0;height:0';
  const base = lines.map((el) => {
    el.append(probe);
    const y = probe.getBoundingClientRect().bottom - box.top;
    probe.remove();
    return y;
  });
  const cap = fs * 0.665;
  const g1 = (base[0] + base[1] - cap) / 2 + fs * 0.004;
  const g2 = base[1] + fs * 0.02 + lw * 0.75;
  const g3 = base[2] + fs * 0.03 + lw * 0.72;
  const end = sp[0].right - box.left;
  const right = W - gx;
  const rl = (g2 - g1) / 2;
  const rr = (g3 - g2) / 2;
  const k = lw * 3.2;
  const r1 = Math.min((g1 - NAV_BOTTOM) / 2.62 - lw * 0.3, (right - end) * 0.2);
  const r2 = (g2 - g1 - lw * 1.55) / 2.62;
  const x1 = end + (right - end) * 0.42;
  const x3 = (sp[2].right - box.left + right - rr) / 2 + lw * 0.4;
  return [
    [W + 90, g1 - r1 * 2.3], [W + 30, g1 - r1 * 2], [right - r1 * 0.2, g1 - r1], ...curl(x1, g1, r1, -1),
    [end - W * 0.05, g1], [W * 0.45, g1], [W * 0.25, g1], ...arc(gx + rl, g1 + rl, rl, -90, -270),
    ...curl(gx + rl * 2 + r2 * 1.6, g2, r2, 1), ...curl(gx + rl * 2 + r2 * 4.9, g2, r2, 1),
    [W * 0.56, g2], [W * 0.68, g2], [W * 0.82, g2], ...arc(right - rr, g2 + rr, rr, -90, 90), ...curl(x3, g3, r2, -1),
    [W * 0.52, g3], [W * 0.4, g3], [W * 0.25, g3], [gx + k * 1.8, g3], ...arc(gx + k, g3 + k, k, -90, -180),
    [gx, (g3 + k + H) / 2], [gx, H + 30],
  ];
}

/** The stretches that pass over an earlier part of the rope, so each crossing reads as over or under. */
function crossings(pts: Loose[], lw: number): [number, number][] {
  const side = (o: Loose, p: Loose, q: Loose) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const found: [number, number][] = [];
  for (let j = 24; j < M - 1; j++) {
    for (let i = 0; i < j - 20; i++) {
      const [a, b, c, d] = [pts[i], pts[i + 1], pts[j], pts[j + 1]];
      if (side(a, b, c) * side(a, b, d) >= 0 || side(c, d, a) * side(c, d, b) >= 0) continue;
      const mid = (i + j) >> 1;
      const lo = Math.max(0, i - 90);
      const hi = Math.min(mid, i + 90);
      const near = (k: number) => {
        for (let n = lo; n <= hi; n++) if (Math.hypot(pts[n][0] - pts[k][0], pts[n][1] - pts[k][1]) < lw * 1.35) return true;
        return false;
      };
      let u = j;
      let v = j;
      while (u > mid + 1 && j - u < 90 && near(u)) u--;
      while (v < M - 1 && v - j < 90 && near(v)) v++;
      found.push([Math.max(0, u - 4), Math.min(M - 1, v + 4)]);
    }
  }
  return found;
}

/** The opening: a cobalt field with one thick line looped between the words. */
export function HeroLine() {
  const heroRef = useRef<HTMLElement>(null);
  const ropeRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const rope = ropeRef.current;
    if (!hero || !rope) return;
    const calm = prefersCalm();
    let pts: Loose[] = [];
    let parts: Part[] = [];
    let started = 0;
    let frame = 0;
    let stopped = false;
    let mx = -1e4;
    let my = -1e4;

    const stroke = (color: string, width: number) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', color);
      path.setAttribute('stroke-width', String(width));
      rope.append(path);
      return path;
    };

    const lay = () => {
      const W = hero.clientWidth;
      const H = hero.clientHeight;
      if (!W) return;
      const lw = lineWidth();
      pts = soften(sample(curve(route(hero, W, H, lw)), M), W <= 820 ? 6 : 5).map(([x, y]) => [x, y, 0, 0]);
      rope.replaceChildren();
      parts = [{ from: 0, to: M - 1, casing: null, line: stroke('stroke-sun', lw) }];
      for (const [from, to] of crossings(pts, lw)) {
        parts.push({ from, to, casing: stroke('stroke-cobalt', lw * 1.4), line: stroke('stroke-sun', lw) });
      }
    };

    const paint = (now: number) => {
      const k = calm ? 1 : clamp((now - started) / 2300);
      const limit = smooth(k) * pts.length;
      let moving = k < 1;
      for (const p of pts) {
        const dx = p[0] - mx;
        const dy = p[1] - my;
        const d = Math.hypot(dx, dy) || 1;
        const push = d < 170 ? (1 - d / 170) ** 2 * 34 : 0;
        const nx = (dx / d) * push;
        const ny = (dy / d) * push;
        p[2] += (nx - p[2]) * 0.12;
        p[3] += (ny - p[3]) * 0.12;
        if (Math.abs(nx - p[2]) + Math.abs(ny - p[3]) > 0.1) moving = true;
      }
      const at = pts.map((p): Point => [p[0] + p[2], p[1] + p[3]]);
      for (const { from, to, casing, line } of parts) {
        const end = Math.min(to, Math.floor(limit));
        if (end - from < 8) {
          casing?.removeAttribute('d');
          line.removeAttribute('d');
          continue;
        }
        casing?.setAttribute('d', toPath(at.slice(from + 3, end - 2)));
        line.setAttribute('d', toPath(at.slice(from, end + 1)));
      }
      frame = moving ? requestAnimationFrame(paint) : 0;
    };
    const go = () => {
      if (!frame && pts.length) frame = requestAnimationFrame(paint);
    };

    const observer = new ResizeObserver(() => {
      lay();
      go();
    });
    // The route depends on the real letter shapes, so wait for the typeface.
    void document.fonts.ready.then(() => {
      if (stopped) return;
      started = performance.now();
      observer.observe(hero);
    });

    const onMove = (event: PointerEvent) => {
      if (calm || event.pointerType !== 'mouse' || window.innerWidth <= 820) return;
      const box = hero.getBoundingClientRect();
      mx = event.clientX - box.left;
      my = event.clientY - box.top;
      go();
    };
    const onLeave = () => {
      mx = my = -1e4;
      go();
    };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      rope.replaceChildren();
    };
  }, []);

  return (
    <section ref={heroRef} className={clsx('on-ink', css.open)} aria-label="Introduction">
      <svg ref={ropeRef} className={css.rope} aria-hidden="true" />
      <h1 className={css.in}>
        <span>We build it.</span> <span>You see</span> <span>every step.</span>
      </h1>
      <div className={clsx(css.lead, css.in)}>
        <p>Tell us what you need. We design it, build it and put it online. When it is finished, it is all yours.</p>
        <div className={css.acts}>
          <Link href="/contact" className={buttonClass('paper', 'lg')}>
            Start a project
          </Link>
          <Link href="/book" className="txt">
            Book a free call
          </Link>
        </div>
      </div>
    </section>
  );
}
