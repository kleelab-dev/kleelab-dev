import type { Metadata } from 'next';
import Link from 'next/link';
import { BookCall } from '@/components/call/BookCall';
import { PageHero, Section } from '@/components/site/Section';
import { StepRail } from '@/components/site/StepRail';

export const metadata: Metadata = {
  title: 'Book a free call',
  description: 'Pick a time for a free 30-minute call about what you want to build. No obligation.',
  alternates: { canonical: '/book' },
};

const ON_THE_CALL = [
  'What you want to build, and who it is for.',
  'What it needs to do on day one, and what can wait.',
  'Rough timing and budget, so we can suggest what fits.',
  'Afterwards we send a written plan with dates and a fixed price.',
];

const ASIDE = 'font-display text-[length:var(--t-2)] font-semibold leading-none tracking-[-0.035em]';

export default function BookPage() {
  return (
    <>
      <PageHero
        title="Let’s talk it through."
        intro="Thirty minutes with the people who would build it. Pick a time that suits you; we send the details by email."
      />
      <Section tone="white">
        <div className="grid gap-x-[clamp(40px,7vw,130px)] gap-y-20 lg:grid-cols-[1.35fr_1fr]">
          <BookCall />
          <aside className="grid content-start gap-14">
            <div>
              <h2 className={ASIDE}>What we cover</h2>
              <StepRail steps={ON_THE_CALL} className="mt-7" />
            </div>
            <div>
              <h2 className={ASIDE}>Rather write it down?</h2>
              <p className="mt-3 text-lg leading-relaxed text-[var(--soft)]">
                Send us a few lines instead and we will reply within one working day.
              </p>
              <Link href="/contact" className="txt mt-5 inline-block">
                Send an enquiry
              </Link>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
