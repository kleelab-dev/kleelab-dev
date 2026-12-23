import type { Metadata } from 'next';
import { clsx } from 'clsx';
import { pricingModel, services } from '@/content/services';
import { ButtonLink } from '@/components/ui/Button';
import { CallToAction } from '@/components/site/CallToAction';
import { AddOnStrip } from '@/components/site/AddOnStrip';
import { Ticks } from '@/components/site/Ticks';
import css from '@/components/site/site.module.css';
import { PageHero, Section } from '@/components/site/Section';
import { Reveal } from '@/components/site/Reveal';
import { ServiceSketch } from '@/components/site/ServiceSketch';
import { QuoteMock } from '@/components/site/QuoteMock';

export const metadata: Metadata = {
  title: 'Website design and development services',
  description: 'Websites, online shops, web apps and internal systems, plus optional deployment, hosting and maintenance.',
  alternates: { canonical: '/services' },
};

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export default function ServicesPage() {
  return (
    <>
      <PageHero
        long
        title="We build it. You run the show."
        intro="Four kinds of thing we build, and three ways we can look after them afterwards. Every project comes with a client dashboard as standard."
      />

      <div className="overflow-x-clip py-[clamp(80px,9vw,150px)]">
        <div className={clsx(css.in, 'grid gap-[clamp(90px,11vw,180px)]')}>
          {services.map((service, index) => {
            const flip = index % 2 === 1;
            return (
              <article id={service.slug} key={service.slug} className="grid scroll-mt-24 items-end gap-x-[clamp(40px,8vw,140px)] gap-y-12 lg:grid-cols-2">
                <div className={clsx('max-w-[300px] sm:max-w-[440px] lg:max-w-none', flip && 'max-lg:ml-auto lg:order-2')}>
                  <ServiceSketch slug={service.slug} run={flip ? 'right' : 'left'} />
                </div>
                <div>
                  <h2 className={css.h}>{service.name}</h2>
                  <p className="mt-6 max-w-[42ch] text-[length:var(--t-3)] leading-snug">{service.summary}</p>
                  <Ticks className="mt-8" items={[...service.includes, 'Your own project dashboard, start to handover']} />
                  <p className="mt-8 leading-relaxed text-[var(--soft)]">
                    Best for {lowerFirst(service.bestFor)}
                    <br />
                    <span className="font-semibold text-ink">{service.timeline}</span>
                  </p>
                  <ButtonLink href={`/services/${service.path}`} variant="secondary" className="mt-8">
                    More about {service.name.toLowerCase()}
                  </ButtonLink>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <AddOnStrip title="Deploy, host, maintain." intro="Add any of these to a project, or ask for them on their own for a site you already have.">
        <ButtonLink href="/care" variant="paper" size="lg">
          More about care plans
        </ButtonLink>
      </AddOnStrip>

      <Section tone="white">
        <div className="grid gap-x-[clamp(40px,8vw,140px)] gap-y-16 lg:grid-cols-2">
          <div>
            <h2 className={css.h}>Clear numbers, agreed up front.</h2>
            <dl className="mt-12 grid gap-9">
              {pricingModel.map((item) => (
                <div key={item.heading}>
                  <dt className="font-display text-[length:var(--t-3)] font-semibold tracking-[-0.02em]">{item.heading}</dt>
                  <dd className="mt-2 max-w-[48ch] text-lg leading-relaxed text-[var(--soft)]">{item.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Reveal className="lg:self-end">
            <QuoteMock />
          </Reveal>
        </div>
      </Section>

      <CallToAction />
    </>
  );
}
