/**
 * The geometry of the one line that runs through the site: it starts tangled,
 * draws each service and stage, and ends straight. Pure maths plus one DOM
 * helper (`sample`), so call that only in the browser.
 */

export type Point = [number, number];

/** How many points a drawing is reduced to, so any two can be blended. */
export const N = 420;
export const TAU = Math.PI * 2;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);

export const toPath = (points: ArrayLike<number>[]) =>
  'M' + points.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L');

/** Evenly spaced points along a path. Browser only. */
export function sample(d: string, n = N): Point[] {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  return Array.from({ length: n }, (_, i) => {
    const q = path.getPointAtLength((length * i) / (n - 1));
    return [q.x, q.y];
  });
}

/** A soft curve through hand-placed points. */
export function curve(P: Point[]): string {
  let d = `M${P[0]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i];
    const b = P[i];
    const c = P[i + 1];
    const e = P[i + 2] || c;
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
}

/** Rounds off corners with a gaussian of width `g`, keeping both ends in place. */
export function soften(p: Point[], g: number): Point[] {
  const n = p.length;
  const w = Math.ceil(g * 3);
  const kernel: number[] = [];
  let total = 0;
  for (let i = -w; i <= w; i++) {
    const k = Math.exp((-i * i) / 2 / g / g);
    kernel.push(k);
    total += k;
  }
  const at = (i: number, a: 0 | 1) =>
    i < 0
      ? 2 * p[0][a] - p[Math.min(n - 1, -i)][a]
      : i >= n
        ? 2 * p[n - 1][a] - p[Math.max(0, 2 * n - 2 - i)][a]
        : p[i][a];
  const mix = (i: number, a: 0 | 1) => {
    let v = 0;
    for (let j = -w; j <= w; j++) v += kernel[j + w] * at(i + j, a);
    return v / total;
  };
  return p.map((_, i) => [mix(i, 0), mix(i, 1)]);
}

/** The starting tangle, in a 1000 by 580 box. */
const KNOT: Point[] = [
  [0, 0], [90, 0], [200, 60], [300, 230], [290, 430], [180, 490], [95, 390], [160, 240], [340, 190], [520, 270],
  [610, 440], [530, 580], [390, 560], [340, 410], [430, 250], [620, 170], [790, 230], [850, 380], [760, 480],
  [640, 410], [650, 240], [760, 80], [900, 0], [1000, 0],
];

/** The tangle as a path, `w` wide and `h` tall, standing on `floor`. Safe on the server. */
export const tanglePath = (w: number, floor: number, h: number) =>
  curve(KNOT.map(([x, y]) => [(w * x) / 1000, Math.round(floor - (h * y) / 580)]));

/** The six project stages, each drawn with the same single line in a 600 by 440 box. */
export const STAGE_PATHS = [
  tanglePath(600, 380, 335),
  'M0 380H120V62Q120 40 142 40H458Q480 40 480 62V112H120H480V380H600',
  'M0 380H120V62Q120 40 142 40H458Q480 40 480 62V112H120H480V380H435V270H335V380H290V165H165V380H120H600',
  'M0 380H300A160 160 0 1 1 413 107L285 275L215 205L285 275L413 107A160 160 0 0 1 300 380H600',
  'M0 380H300A160 160 0 0 1 140 220H460H140A160 160 0 0 1 300 60A72 160 0 0 1 300 380A72 160 0 0 1 300 60A160 160 0 0 1 300 380H600',
  'M0 220H70A95 95 0 0 1 260 220A95 95 0 0 1 70 220A95 95 0 0 1 260 220H420V315H470V220H515V285H565V220H600',
];

/** Services and care plans, each one line in a 340 by 300 box, standing on y = 290. */
export const SERVICE_PATHS: Record<string, string> = {
  websites: 'M0 290H50V60Q50 40 70 40H270Q290 40 290 60V100H50H290V290H235V165H105V290H50H340',
  shops: 'M0 290H50L72 115H120V82A50 50 0 0 1 220 82V115H120H268L290 290H50H340',
  apps: 'M0 290H95V60Q95 30 125 30H215Q245 30 245 60V100L165 195L130 160L165 195L245 100V290H95H340',
  systems:
    'M0 290H70V206a36 36 0 0 1 0 -72a36 36 0 0 1 0 72a36 36 0 0 1 0 -72V70H134a36 36 0 0 1 72 0a36 36 0 0 1 -72 0a36 36 0 0 1 72 0H270V134a36 36 0 0 1 0 72a36 36 0 0 1 0 -72a36 36 0 0 1 0 72V290H70H340',
  deployment: 'M0 290H170A120 120 0 0 1 50 170H290H50A120 120 0 0 1 170 50A54 120 0 0 1 170 290A54 120 0 0 1 170 50A120 120 0 0 1 170 290H340',
  hosting: 'M0 290H95A60 60 0 0 1 95 170A76 76 0 0 1 235 140A76 76 0 0 1 245 290H340',
  maintenance: 'M0 290H60V70H115V40V100V70H225V40V100V70H280V135H60H280V290H60H340',
};

/** The loose part of a progress line: even round loops from x0 to x1. */
export const coil = (x0: number, x1: number, floor: number): Point[] =>
  Array.from({ length: N }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / (N - 1);
    const t = ((x - x1) / 136) * TAU;
    const ease = smooth(clamp((x - x0) / 70)) * smooth(clamp((x1 - x) / 90));
    const r = (57 + 6 * Math.sin(x / 95)) * ease;
    return [x + r * Math.sin(t), floor - r * (1 - Math.cos(t))];
  });

/** The line's width on screen. Matches --line in globals.css. */
export const lineWidth = () => clamp(window.innerWidth * 0.0175, 13, 28);

export const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
