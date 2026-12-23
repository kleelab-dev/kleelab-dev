import Link from 'next/link';
import localFont from 'next/font/local';
import { clsx } from 'clsx';
import { buttonClass } from '@/components/ui/Button';
import { TileWall } from '@/components/home/TileWall';
import css from '@/components/site/site.module.css';

/** Gabarito extra bold, the rounder face of the opening headline. Loaded here, so only the home page fetches it. */
const round = localFont({ src: '../../fonts/gabarito-800.woff2', weight: '800', display: 'swap' });

/** The opening: a cobalt field with the promise on one side and a wall of logo tiles on the other. */
export function HeroTiles() {
  return (
    <section className={clsx('on-ink', css.open)} aria-label="Introduction">
      <div className={css.words}>
        <h1 className={round.className}>
          <span>We build it.</span> <span>You see</span> <span>every step.</span>
        </h1>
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
      <TileWall shape="tall" className={css.tall} />
      <TileWall shape="wide" className={css.wide} />
    </section>
  );
}
