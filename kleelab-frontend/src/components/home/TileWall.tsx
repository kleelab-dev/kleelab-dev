'use client';

import type { MouseEvent, PointerEvent } from 'react';
import { clsx } from 'clsx';
import { prefersCalm } from '@/components/site/line';
import { LOWER_ARC, TILE_ARC, UPPER_ARC, UPRIGHT } from '@/components/ui/Logo';
import css from '@/components/site/site.module.css';

/** Tile and arc colours, by the letter used in the patterns below. */
const COLORS: Record<string, [string, string]> = {
  a: ['fill-prussian', 'fill-sky'],
  b: ['fill-prussian-deep', 'fill-cobalt'],
  c: ['fill-sky', 'fill-prussian'],
  d: [css.tint, 'fill-cobalt'],
  e: ['fill-prussian', 'fill-chalk'],
  f: ['fill-cobalt', css.tint],
  g: ['fill-cobalt', 'fill-prussian'],
};

/** One row per line. Each tile is a colour letter and its quarter turns; K marks the logo's top left, -- the rest of it. */
const WALLS = {
  tall: ['g0 d2 a0 b3 g2', 'c0 d1 f3 e0 b2', 'f0 g3 c0 g3 c3', 'f0 K- -- g1 f2', 'a0 -- -- e1 g2', 'd1 e0 f2 b3 c2', 'e0 a1 e2 c1 d3', 'b1 e1 g0 b1 a2', 'e2 c3 e3 c1 f3'],
  strip: ['g0 d2 a0 f3 g2', 'c0 a1 f1 e0 c2', 'f2 g1 e3 c1 d0', 'c1 e2 f0 a3 g1', 'g3 d1 c2 f1 e0', 'a0 f3 g2 d3 c1'],
  wide: ['g0 a0 c1 f2 c1 e0', 'f1 d3 K- -- g2 e3', 'c0 g0 -- -- c3 d3', 'e1 b1 a1 c1 b2 e1', 'd3 f2 g2 c3 b3 f3'],
};

/** Gives the tile's arc another quarter turn. Straight to the DOM: nothing else needs to know. */
function turn(event: MouseEvent<SVGSVGElement>) {
  const arc = event.currentTarget.querySelector<SVGPathElement>('path');
  if (!arc || prefersCalm()) return;
  const turns = Number(arc.dataset.turns) + 1;
  arc.dataset.turns = String(turns);
  arc.style.transform = `rotate(${turns * 90}deg)`;
}
const onEnter = (event: PointerEvent<SVGSVGElement>) => {
  if (event.pointerType === 'mouse') turn(event);
};

/** A wall of tiles cut from the logo's curve, with the logo set into it. Drawn on the server, so it is there at first paint. */
export function TileWall({ shape, className }: { shape: keyof typeof WALLS; className?: string }) {
  const rows = WALLS[shape].map((row) => row.split(' '));
  return (
    <svg
      viewBox={`0 0 ${rows[0].length * 48} ${rows.length * 48}`}
      preserveAspectRatio="xMidYMin slice"
      className={clsx(css.wall, className)}
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        row.map((tile, x) => {
          if (tile === '--') return null;
          if (tile === 'K-') {
            return (
              <g key={`${x}-${y}`} transform={`translate(${x * 48} ${y * 48})`}>
                <path className="fill-paper" d={UPRIGHT} transform="translate(14)" />
                <path className="fill-sun" d={UPPER_ARC} transform="translate(14)" />
                <path className="fill-paper" d={LOWER_ARC} transform="translate(14)" />
              </g>
            );
          }
          const [ground, arc] = COLORS[tile[0]];
          const turns = Number(tile[1]);
          return (
            <svg key={`${x}-${y}`} x={x * 48} y={y * 48} width="48" height="48" onPointerEnter={onEnter} onClick={turn}>
              <rect width="48" height="48" className={ground} />
              <path d={TILE_ARC} className={arc} data-turns={turns} style={{ transform: `rotate(${turns * 90}deg)` }} />
            </svg>
          );
        }),
      )}
    </svg>
  );
}
