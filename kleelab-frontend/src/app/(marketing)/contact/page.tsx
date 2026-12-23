import type { Metadata } from 'next';
import { studio } from '@/content/site';
import { AskButton } from '@/components/site/AskButton';
import { ContactForm } from '@/components/site/ContactForm';
import { PageHero, Section } from '@/components/site/Section';
import { QuoteMock } from '@/components/site/QuoteMock';
import { StepRail } from '@/components/site/StepRail';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: 'Start a website project',
  description: 'Tell us what you need. We reply within one working day to set up a free first call.',
  alternates: { canonical: '/contact' },
};

const NEXT_STEPS = [
  'We reply within one working day.',
  'A free 30-minute call to understand what you need. You can book it yourself right now if you prefer.',
  'A written plan with dates and a fixed price.',
  'You approve it and the work starts.',
  'We email you a link to choose a password, and your project dashboard is ready the same day. There is nothing to sign up for.',
];

const ASIDE = 'font-display text-[length:var(--t-2)] font-semibold leading-none tracking-[-0.035em]';

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Let’s get started."
        intro="A few lines is plenty. Tell us what you are hoping to build and we will take it from there."
      />
      <Section tone="white">
        <div className="grid gap-x-[clamp(40px,7vw,130px)] gap-y-20 lg:grid-cols-[1.35fr_1fr]">
          <ContactForm />
          <aside className="grid content-start gap-14">
            <div>
              <h2 className={ASIDE}>What happens next</h2>
              <StepRail steps={NEXT_STEPS} className="mt-7" />
            </div>
            <QuoteMock size="sm" />
            <div>
              <h2 className={ASIDE}>Rather talk first?</h2>
              <p className="mt-3 text-lg leading-relaxed text-[var(--soft)]">
                Skip the form and pick a time for a free 30-minute call with the team. Or ask the assistant how we work right now;
                it can pass you to the team when you are ready.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <ButtonLink href="/book">Book a free call</ButtonLink>
                <AskButton variant="secondary">Open the chat</AskButton>
              </div>
            </div>
            <p className="text-lg">
              Or email{' '}
              <a href={`mailto:${studio.email}`} className="txt break-all">
                {studio.email}
              </a>
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}
