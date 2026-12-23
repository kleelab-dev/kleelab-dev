import Link from 'next/link';
import { clsx } from 'clsx';
import type { Service } from '@/content/services';
import { ServicePicture } from '@/components/home/ServicePicture';
import { TileWall } from '@/components/home/TileWall';
import { buttonClass } from '@/components/ui/Button';
import css from '@/components/site/site.module.css';
import { round } from '@/fonts/round';

/** The four services as panels of colour cut like the hero's tiles, then a way in for anyone who cannot tell which they need. */
export function ServiceStrip({ services }: { services: Pick<Service, 'slug' | 'path' | 'name' | 'summary' | 'timeline'>[] }) {
  return (
    <section aria-labelledby="services-title">
      <div className={css.offer}>
        <h2 id="services-title" className={round.className}>
          What can we build for you?
        </h2>
        <p>
          From a <span className={css.nowrap}>five-page</span> site to the system that runs your week.
        </p>
      </div>
      <ul className={css.panels}>
        {services.map((service) => (
          <li key={service.slug}>
            <Link href={`/services/${service.path}`}>
              <ServicePicture slug={service.slug} />
              <div>
                <h3>{service.name}</h3>
                <p>{service.summary}</p>
                <p className={css.when}>{service.timeline}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className={clsx('on-ink', css.unsure)}>
        <div>
          <h2 className={round.className}>Not sure which one?</h2>
          <p>Tell us what is slowing you down. We will say what fits.</p>
          <Link href="/contact" className={buttonClass('paper', 'lg')}>
            Start a project
          </Link>
        </div>
        <TileWall shape="strip" />
      </div>
    </section>
  );
}
