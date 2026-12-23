import type { Metadata } from 'next';
import Link from 'next/link';
import { CallToAction } from '@/components/site/CallToAction';
import { PortfolioCard } from '@/components/site/PortfolioCard';
import { PageHero, Section, SectionHeading } from '@/components/site/Section';
import { ExampleShot } from '@/components/site/ExampleShot';
import { ButtonLink } from '@/components/ui/Button';
import { getPortfolio } from '@/lib/portfolio';

export const metadata: Metadata = {
  title: 'Portfolio: sites we built and ready-made sites',
  description: 'Sites KleeLab has built, and ready-made sites we change to suit your business and set up for you.',
  alternates: { canonical: '/portfolio' },
};

const GRID = 'mt-14 grid gap-x-[clamp(28px,4vw,64px)] gap-y-16 md:grid-cols-2';

export default async function PortfolioPage() {
  const items = await getPortfolio();
  const forSale = items.filter((item) => item.kind === 'for_sale');
  const work = items.filter((item) => item.kind === 'work');

  return (
    <>
      <PageHero
        long
        title="Sites we built, and sites ready for you."
        intro="Look through work we have handed over, or pick a ready-made site. We change the words, colours and pictures to suit your business, then set it up on your own domain."
      >
        {forSale.length > 0 && work.length > 0 && (
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
            <ButtonLink href="#ready-made" variant="paper" size="lg">
              Ready-made sites
            </ButtonLink>
            <Link href="#our-work" className="txt">
              Sites we built
            </Link>
          </div>
        )}
      </PageHero>

      {items.length === 0 && (
        <Section tone="white">
          <div className="grid gap-x-[clamp(28px,5vw,90px)] gap-y-14 lg:grid-cols-[1fr_1.1fr] lg:items-end">
            <p className="font-display text-[length:var(--t-2)] font-semibold leading-[1.1] tracking-[-0.035em]">
              New pieces are on their way. In the meantime, see{' '}
              <Link href="/work" className="text-cobalt underline decoration-4 underline-offset-[0.18em] hover:decoration-[7px]">
                the kind of thing we build
              </Link>
              .
            </p>
            <figure>
              <ExampleShot shot="shop" />
              <figcaption className="mt-3 text-sm text-[var(--soft)]">An example, not a client project</figcaption>
            </figure>
          </div>
        </Section>
      )}

      {forSale.length > 0 && (
        <Section tone="white" id="ready-made">
          <SectionHeading
            title="Start from one of these."
            intro="Each one is a working site. Open the demo, then tell us what to change. It costs less and is ready sooner than starting from nothing."
          />
          <div className={GRID}>
            {forSale.map((item, index) => (
              <PortfolioCard key={item.slug} item={item} priority={index < 2} />
            ))}
          </div>
        </Section>
      )}

      {work.length > 0 && (
        <Section id="our-work">
          <SectionHeading title="Sites we built for clients." intro="Shown with each client's agreement." />
          <div className={GRID}>
            {work.map((item, index) => (
              <PortfolioCard key={item.slug} item={item} priority={forSale.length === 0 && index < 2} />
            ))}
          </div>
        </Section>
      )}

      <CallToAction title="Want something like these?" />
    </>
  );
}
