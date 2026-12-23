import type { ReactNode } from 'react';
import { TILE_ARC } from '@/components/ui/Logo';
import css from '@/components/site/site.module.css';

/** One of the hero's tiles, `size` wide. Its arc turns when the panel is pointed at. */
function Tile({ x, y, size, ground, arc, turns = 0 }: { x: number; y: number; size: number; ground: string; arc: string; turns?: number }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 48 48">
      <rect width="48" height="48" className={ground} />
      <g transform={`rotate(${turns * 90} 24 24)`}>
        <path d={TILE_ARC} className={`${arc} ${css.arc}`} />
      </g>
    </svg>
  );
}

const BOX = 'M0 24V12A12 12 0 0 1 12 0H132A12 12 0 0 1 144 12V24Z';

/** What each service is, in the hero's shapes and colours, in a 192 by 192 box. */
const PICTURES: Record<string, ReactNode> = {
  websites: (
    <>
      <rect x="24" y="30" width="144" height="132" rx="12" className="fill-paper" />
      <path d={BOX} transform="translate(24 30)" className="fill-prussian-deep" />
      <circle cx="38" cy="42" r="4" className="fill-sun" />
      <circle cx="50" cy="42" r="4" className="fill-sky" />
      <circle cx="62" cy="42" r="4" className="fill-paper" />
      <rect x="36" y="66" width="60" height="11" rx="2" className="fill-prussian-deep" />
      <rect x="36" y="82" width="42" height="11" rx="2" className="fill-prussian-deep" />
      <rect x="36" y="102" width="38" height="14" rx="7" className="fill-sun" />
      <Tile x={108} y={66} size={48} ground="fill-cobalt" arc={css.tint} turns={2} />
      <Tile x={36} y={126} size={24} ground={css.tint} arc="fill-cobalt" />
      <Tile x={60} y={126} size={24} ground="fill-prussian" arc="fill-sky" turns={1} />
      <Tile x={84} y={126} size={24} ground="fill-cobalt" arc={css.tint} turns={2} />
      <Tile x={108} y={126} size={24} ground="fill-sky" arc="fill-prussian" turns={3} />
      <Tile x={132} y={126} size={24} ground="fill-prussian" arc="fill-chalk" />
    </>
  ),
  shops: (
    <>
      <rect x="36" y="60" width="120" height="102" className="fill-paper" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d="M0 30H36V72a18 18 0 0 1-36 0Z" transform={`translate(${24 + i * 36})`} className={i % 2 ? 'fill-prussian-deep' : 'fill-sun'} />
      ))}
      <Tile x={48} y={104} size={36} ground="fill-cobalt" arc={css.tint} />
      <path d="M96 162V122a18 18 0 0 1 36 0V162Z" className="fill-prussian-deep" />
      <circle cx="124" cy="140" r="3" className="fill-sun" />
    </>
  ),
  apps: (
    <>
      <rect x="30" y="36" width="132" height="126" rx="12" className="fill-paper" />
      <path d="M30 66V48a12 12 0 0 1 12-12H150a12 12 0 0 1 12 12V66Z" className="fill-prussian-deep" />
      <rect x="56" y="24" width="10" height="24" rx="5" className="fill-sun" />
      <rect x="126" y="24" width="10" height="24" rx="5" className="fill-sun" />
      {[1, 2, 4, 5, 7, 8, 10, 11].map((day) => (
        <rect key={day} x={42 + (day % 4) * 28} y={76 + Math.floor(day / 4) * 28} width="24" height="24" rx="3" className={css.tint} />
      ))}
      <path d="M126 100A24 24 0 0 0 150 76H126Z" className="fill-cobalt" />
      <path d="M70 156A24 24 0 0 0 94 132H70Z" className="fill-cobalt" />
      <circle cx="110" cy="116" r="16" className="fill-sun" />
      <path d="M103 116l5 6 9-11" className={css.tick} />
    </>
  ),
  systems: (
    <>
      <path d="M48 48H120A24 24 0 0 1 120 96H72A24 24 0 0 0 72 144H144" fill="none" strokeWidth="16" className="stroke-sky" />
      <rect x="24" y="24" width="48" height="48" rx="4" className="fill-paper" />
      <Tile x={32} y={32} size={32} ground="fill-paper" arc="fill-cobalt" />
      <circle cx="132" cy="48" r="24" className="fill-sun" />
      <path d="M122 48l7 8 13-16" className={css.tick} />
      <circle cx="96" cy="96" r="17" className="fill-paper" />
      <circle cx="96" cy="96" r="7" className="fill-cobalt" />
      <path d="M24 144V120A24 24 0 0 1 48 96H72V120A24 24 0 0 1 48 144Z" className="fill-cobalt" />
      <circle cx="144" cy="144" r="24" className="fill-paper" />
      <circle cx="144" cy="144" r="10" className="fill-cobalt" />
    </>
  ),
};

export function ServicePicture({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 192 192" aria-hidden="true">
      {PICTURES[slug]}
    </svg>
  );
}
