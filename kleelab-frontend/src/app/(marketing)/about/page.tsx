import type { Metadata } from 'next';
import { CallToAction } from '@/components/site/CallToAction';
import { PageHero, Section, SectionHeading } from '@/components/site/Section';
import { BeforeAfter } from '@/components/site/BeforeAfter';
import { Statements, Ticks } from '@/components/site/Ticks';
import css from '@/components/site/site.module.css';

export const metadata: Metadata = {
  title: 'About KleeLab',
  description: 'KleeLab is a small, remote team that designs and builds websites and systems for organisations of every size.',
  alternates: { canonical: '/about' },
};

const BELIEFS = [
  {
    heading: 'The people you meet do the work',
    body: 'A small team working on a handful of projects at a time. Nobody you speak to is handing your project to someone you have never met.',
  },
  {
    heading: 'Boring where it matters',
    body: 'Passwords, payments and data handling are not places to be clever. We use well-understood tools there and save the invention for the parts people see.',
  },
  {
    heading: 'Everything in your name',
    body: 'Domains, hosting and accounts are registered to you. If you ever want to leave, you take everything with you and we help you move it.',
  },
  {
    heading: 'Done beats nearly done',
    body: 'We would rather hand over a smaller system that is completely finished than a bigger one with three parts that nearly work.',
  },
];

const TURN_DOWN = [
  'Projects where the brief is a copy of a competitor’s website.',
  'Work where the person who decides will never be in the room.',
  'Anything that needs an answer faster than it can be done properly.',
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        long
        title="A small team that builds properly."
        intro="We design and build websites, web apps and internal systems for start-ups, charities, clinics, schools, shops and everyone in between. We work remotely with clients wherever they are, and we show our work as we go."
      />

      <Section tone="white">
        <h2 className={css.h}>Four rules we do not bend</h2>
        <Statements items={BELIEFS} className="mt-[clamp(44px,6vw,96px)]" />
      </Section>

      <Section className="overflow-x-clip">
        <SectionHeading
          title="Because waiting in the dark is the worst part."
          intro="Most people who have had a website built remember the silence: weeks between emails, then a big reveal that was not quite right. Our client dashboard exists so that never happens. You see the work while it can still change."
        />
        <BeforeAfter className="mt-[clamp(56px,7vw,110px)]" />
      </Section>

      <Section tone="ink">
        <div className="grid gap-x-[clamp(40px,8vw,140px)] gap-y-12 lg:grid-cols-2">
          <h2 className={css.h}>What we turn down</h2>
          <Ticks tone="sun" className="gap-7 text-[length:var(--t-3)] leading-snug" items={TURN_DOWN} />
        </div>
      </Section>

      <CallToAction />
    </>
  );
}
