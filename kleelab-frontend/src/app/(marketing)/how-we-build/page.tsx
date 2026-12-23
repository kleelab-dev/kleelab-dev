import type { Metadata } from 'next';
import { processStages } from '@/content/site';
import { CallToAction } from '@/components/site/CallToAction';
import { PageHero, Section } from '@/components/site/Section';
import { clsx } from 'clsx';
import { Statements } from '@/components/site/Ticks';
import css from '@/components/site/site.module.css';
import { StageSketch } from '@/components/site/StageSketch';

export const metadata: Metadata = {
  title: 'How we build your website, step by step',
  description: 'Six steps from the first call to hand-over, each one visible and approved on your client dashboard.',
  alternates: { canonical: '/how-we-build' },
};

const PRINCIPLES = [
  { heading: 'Show, do not tell', body: 'You see working software early and often, on a private preview link, not a slide deck at the end.' },
  { heading: 'Decisions in writing', body: 'Every approval lives on your dashboard with a date and a name, so scope never drifts quietly.' },
  { heading: 'Plain words', body: 'We explain trade-offs without jargon and only ask you for the decisions that are yours to make.' },
  { heading: 'Built to hand over', body: 'Clean code, real documentation and accounts in your name, so you are never locked in to us.' },
];

export default function HowWeBuildPage() {
  return (
    <>
      <PageHero
        long
        title="Built in the open, step by step."
        intro="Six steps, the same every time. Your dashboard shows exactly where we are, what we need from you and what is coming next."
      />

      <div className="overflow-x-clip bg-white py-[clamp(80px,9vw,150px)]">
        <ol className={clsx(css.in, 'grid gap-[clamp(90px,11vw,180px)]')}>
          {processStages.map((stage, index) => {
            const flip = index % 2 === 1;
            return (
              <li key={stage.name} className="grid items-end gap-x-[clamp(40px,8vw,140px)] gap-y-10 lg:grid-cols-2">
                <div className={clsx('max-w-[320px] sm:max-w-[500px] lg:max-w-none', flip && 'max-lg:ml-auto lg:order-2')}>
                  <StageSketch index={index} run={flip ? 'right' : 'left'} />
                </div>
                <div>
                  <h2 className={css.h}>{stage.name}</h2>
                  <p className="mt-6 max-w-[36ch] text-[length:var(--t-3)] font-medium leading-snug">{stage.short}</p>
                  <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-[var(--soft)]">{stage.detail}</p>
                  <p className="mt-8 max-w-[56ch] bg-sun px-6 py-5 leading-relaxed">
                    <span className="font-semibold">Your part: </span>
                    {stage.youDo}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <Section tone="ink">
        <h2 className={css.h}>How we behave along the way</h2>
        <Statements inverted items={PRINCIPLES} className="mt-[clamp(44px,6vw,96px)]" />
      </Section>

      <CallToAction title="Want to see it from the inside?" body="Start a project and your dashboard is ready the same day. The first call is free, so it costs nothing to find out." />
    </>
  );
}
