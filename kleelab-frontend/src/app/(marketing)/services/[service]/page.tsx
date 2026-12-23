import { SITE_URL } from '@/lib/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { clsx } from 'clsx';
import { services } from '@/content/services';
import { ButtonLink } from '@/components/ui/Button';
import { CallToAction } from '@/components/site/CallToAction';
import { PageHero, Section, SectionHeading } from '@/components/site/Section';
import { Questions } from '@/components/site/Questions';
import { Statements, Ticks } from '@/components/site/Ticks';
import css from '@/components/site/site.module.css';
import { ServiceSketch } from '@/components/site/ServiceSketch';
import { ServiceHero } from '@/components/site/ServiceHero';
import { PortfolioCard } from '@/components/site/PortfolioCard';
import { getPortfolio } from '@/lib/portfolio';

type Props = { params: Promise<{ service: string }> };

// Only the four services exist; anything else is a 404 rather than an empty page.
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ service: service.path }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service: path } = await params;
  const service = services.find((s) => s.path === path);
  if (!service) return { title: 'Not found' };
  return {
    title: service.page.title,
    description: service.page.description,
    alternates: { canonical: `/services/${service.path}` },
    openGraph: { title: service.page.title, description: service.page.description, url: `/services/${service.path}` },
  };
}

export default async function ServicePage({ params }: Props) {
  const { service: path } = await params;
  const service = services.find((s) => s.path === path);
  if (!service) notFound();
  const { page } = service;
  const url = `${SITE_URL}/services/${service.path}`;
  const others = services.filter((s) => s.slug !== service.slug);
  // Real work that staff tagged with this service in admin. Empty, or the API down, hides the band.
  const work = (await getPortfolio()).filter((item) => item.tags.includes(service.slug)).slice(0, 3);

  // What search engines read: the service, where it sits in the site, and its common questions.
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.name,
        serviceType: page.title,
        description: page.description,
        url,
        provider: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Services', item: `${SITE_URL}/services` },
          { '@type': 'ListItem', position: 2, name: service.name, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />

      <PageHero long title={page.heading} intro={page.intro} aside={<ServiceHero service={service} />}>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
          <ButtonLink href="/contact" size="lg" variant="paper">
            Start a project
          </ButtonLink>
          <Link href="/book" className="txt">
            Book a free call
          </Link>
          <Link href="/services" className="txt">
            All services
          </Link>
        </div>
      </PageHero>

      <Section className="overflow-x-clip">
        <div className="grid items-end gap-x-[clamp(40px,8vw,140px)] gap-y-14 lg:grid-cols-2">
          <div>
            <h2 className={css.h}>This is for you if…</h2>
            <Ticks className="mt-10 text-[length:var(--t-3)]" items={page.signs} />
            <p className="mt-10 text-lg leading-relaxed text-[var(--soft)]">
              Best for {service.bestFor.charAt(0).toLowerCase() + service.bestFor.slice(1)}
              <br />
              <span className="font-semibold text-ink">{service.timeline}</span>
            </p>
          </div>
          <div className="ml-auto w-full max-w-[300px] sm:max-w-[460px] lg:max-w-none">
            <ServiceSketch slug={service.slug} run="right" />
          </div>
        </div>
      </Section>

      {page.examples && (
        <Section tone="white">
          <SectionHeading title="Systems we can build for you." intro="Some of the systems we are asked for most often." />
          <ul className="mt-14 columns-1 gap-x-[clamp(40px,6vw,110px)] md:columns-2">
            {page.examples.map((example) => (
              <li key={example.name} className="mb-9 break-inside-avoid">
                <h3 className="font-display text-[length:var(--t-3)] font-semibold tracking-[-0.02em]">{example.name}</h3>
                <p className="mt-1.5 max-w-[52ch] leading-relaxed text-[var(--soft)]">{example.body}</p>
              </li>
            ))}
          </ul>
          {/* The list is a starting point, not a menu: invite the one we did not name. */}
          <div className="mt-10 flex flex-col items-start gap-8 bg-grid p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-[60ch] text-lg leading-relaxed">
              If your team does it every day, we can most likely build a system for it. Describe how the work happens now and we
              will tell you what we would build.
            </p>
            <ButtonLink href="/contact" size="lg" className="shrink-0">
              Tell us what you need
            </ButtonLink>
          </div>
        </Section>
      )}

      <Section tone="ink">
        <h2 className={css.h}>Once it is built.</h2>
        <Statements inverted items={page.outcomes} className="mt-[clamp(44px,6vw,96px)]" />
      </Section>

      <Section tone="white">
        <div className="grid gap-x-[clamp(40px,8vw,140px)] gap-y-12 lg:grid-cols-2">
          <SectionHeading title="What you get" className="!grid-cols-1" />
          <Ticks className="text-[length:var(--t-3)]" items={[...service.includes, 'Your own project dashboard, start to handover']} />
        </div>
      </Section>

      <Section>
        <h2 className={clsx(css.h, 'mb-[clamp(36px,5vw,72px)]')}>Asked before</h2>
        <Questions items={page.faqs.map((faq) => ({ q: faq.question, a: faq.answer }))} />
      </Section>

      {work.length > 0 && (
        <Section tone="white">
          <SectionHeading title={`${service.name} we have built`} intro="Projects from our portfolio." />
          <div className="mt-14 grid gap-x-[clamp(28px,4vw,64px)] gap-y-14 md:grid-cols-2">
            {work.map((item) => (
              <PortfolioCard key={item.slug} item={item} compact />
            ))}
          </div>
        </Section>
      )}

      <Section tone={work.length > 0 ? 'paper' : 'white'}>
        <p className="font-display text-[length:var(--t-2)] font-semibold leading-tight tracking-[-0.035em]">
          We also build{' '}
          {others.map((other, i) => (
            <Fragment key={other.slug}>
              {i > 0 && (i === others.length - 1 ? ' and ' : ', ')}
              <Link href={`/services/${other.path}`} className="text-cobalt underline decoration-4 underline-offset-[0.18em] hover:decoration-[7px]">
                {other.name.toLowerCase()}
              </Link>
            </Fragment>
          ))}
          .
        </p>
      </Section>

      <CallToAction />
    </>
  );
}
