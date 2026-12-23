import Image from 'next/image';
import Link from 'next/link';
import { clsx } from 'clsx';
import { buttonClass } from '@/components/ui/Button';
import { TileWall } from '@/components/home/TileWall';
import css from '@/components/site/site.module.css';
import { round } from '@/fonts/round';
import person from '@/images/hero-person.webp';

/**
 * The opening: the promise on a cobalt field, a person behind it, and a wall of logo tiles.
 * The photo (pexels.com/photo/15283143, Pexels licence) is grey on black and blended into the field.
 * It is already small, so it skips the image optimiser and its slow first request.
 */
export function HeroTiles() {
  return (
    <section className={clsx('on-ink', css.open)} aria-label="Introduction">
      <div className={css.person}>
        <Image src={person} alt="" preload unoptimized />
      </div>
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
