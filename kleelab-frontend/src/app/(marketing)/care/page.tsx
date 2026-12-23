import type { Metadata } from 'next';
import { clsx } from 'clsx';
import { careTerms, careTiers } from '@/content/services';
import { AskButton } from '@/components/site/AskButton';
import { CallToAction } from '@/components/site/CallToAction';
import { PageHero, Section } from '@/components/site/Section';
import { Reveal } from '@/components/site/Reveal';
import { CareReportMock } from '@/components/site/CareReportMock';
import { AddOnStrip } from '@/components/site/AddOnStrip';
import { Ticks } from '@/components/site/Ticks';
import css from '@/components/site/site.module.css';

export const metadata: Metadata = {
  title: 'Care plans: website hosting and maintenance',
  description: 'Deployment, managed hosting and maintenance for the sites and systems we build, or ones you already have.',
  alternates: { canonical: '/care' },
};

const STEPS = [
  { heading: 'Ask', body: 'Request a care plan from your dashboard, or get in touch if we did not build your site.' },
  { heading: 'Health check', body: 'We review what you have, fix anything urgent and agree what the plan covers.' },
  { heading: 'We look after it', body: 'Updates, backups and monitoring run quietly. Changes go through your dashboard.' },
  { heading: 'Monthly report', body: 'What we did, what we found and anything worth planning for.' },
];

export default function CarePage() {
  return (
    <>
      <PageHero
        long
        title="We keep it running. You keep it yours."
        intro="Optional services for after launch. Pick one, two or all three, add them to any project, or bring us a site somebody else built."
      >
        <div className="mt-9">
          <AskButton question="What would a care plan include for us?" variant="paper" size="lg">
            Ask what a plan would cover
          </AskButton>
        </div>
      </PageHero>

      <AddOnStrip title="After launch" note="Billed monthly. Cancel with a month of notice, and we help you move if you leave." />

      <Section>
        <h2 className={clsx(css.h, 'max-w-[14ch]')}>Pick a plan that fits your site.</h2>
        <div className="mt-[clamp(44px,6vw,96px)] grid gap-14">
          {careTiers.map((tier) => (
            <article
              key={tier.code}
              className={clsx(
                'grid gap-x-[clamp(28px,5vw,90px)] gap-y-8 lg:grid-cols-[1.05fr_1fr_1.1fr]',
                // The sun field reaches both page edges and turns once, like the line.
                tier.featured &&
                  'ml-0 mr-[calc(var(--gutr)*-1)] rounded-tl-[var(--curve)] bg-sun py-[clamp(44px,5vw,80px)] pl-[clamp(28px,5vw,80px)] pr-[var(--gutr)]',
              )}
            >
              <div>
                <h3 className="font-display text-[length:var(--t-2)] font-semibold leading-none tracking-[-0.035em]">{tier.name}</h3>
                <p className="mt-4 max-w-[36ch] text-lg leading-relaxed">{tier.forWho}</p>
                {tier.featured && <p className="mt-4 font-semibold">Best for most</p>}
              </div>
              <div>
                <p className="font-display text-[clamp(2.5rem,4.4vw,4.4rem)] font-semibold leading-none tracking-[-0.045em]">{tier.naira}</p>
                <p className="mt-3 leading-relaxed">
                  a month
                  <br />
                  or {tier.dollars} a month outside Nigeria
                </p>
              </div>
              <Ticks items={[tier.hours, ...tier.includes]} />
            </article>
          ))}
        </div>
        <ul className="mt-16 grid max-w-[70ch] gap-2 text-[var(--soft)]">
          {careTerms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </Section>

      <Section tone="white">
        <h2 className={clsx(css.h, 'max-w-[15ch]')}>Four steps, then nothing to think about.</h2>
        <div className="mt-[clamp(44px,6vw,96px)] grid gap-x-[clamp(40px,8vw,140px)] gap-y-16 lg:grid-cols-2">
          <ol className="grid content-start gap-10">
            {STEPS.map((step) => (
              <li key={step.heading}>
                <h3 className="font-display text-[length:var(--t-2)] font-semibold leading-none tracking-[-0.035em]">{step.heading}</h3>
                <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-[var(--soft)]">{step.body}</p>
              </li>
            ))}
          </ol>
          <Reveal className="lg:self-end">
            <CareReportMock />
          </Reveal>
        </div>
      </Section>

      <CallToAction title="Need a hand with a site you already have?" body="Tell us what it runs on and what is bothering you. We will take a look and suggest the smallest plan that fixes it." />
    </>
  );
}
