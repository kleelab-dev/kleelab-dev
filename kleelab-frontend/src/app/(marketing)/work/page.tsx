import type { Metadata } from 'next';
import { CallToAction } from '@/components/site/CallToAction';
import { ExampleShot } from '@/components/site/ExampleShot';
import { PageHero, Section } from '@/components/site/Section';
import { clsx } from 'clsx';
import { workExamples } from '@/content/work';

export const metadata: Metadata = {
  title: 'Our work: websites, shops and web apps',
  description: 'The kinds of websites and systems KleeLab designs and builds.',
  alternates: { canonical: '/work' },
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        title="The kind of thing we build."
        long
        intro="Case studies are on their way as current projects are handed over. Until then, here are the shapes of project we take on most often."
      />
      <Section tone="white">
        <div className="grid gap-x-[clamp(28px,5vw,90px)] gap-y-[clamp(64px,8vw,130px)] md:grid-cols-2">
          {workExamples.map((example, index) => (
            <article key={example.code} className={clsx(index % 2 === 1 && 'md:translate-y-[clamp(48px,8vw,130px)]')}>
              <ExampleShot shot={example.shot} />
              <h2 className="mt-7 font-display text-[length:var(--t-2)] font-semibold leading-[1.05] tracking-[-0.035em]">{example.title}</h2>
              <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-[var(--soft)]">{example.body}</p>
              <p className="mt-4 font-semibold">
                {example.sector} example: {example.stack.join(', ')}
              </p>
            </article>
          ))}
        </div>
        <div aria-hidden className="hidden h-[clamp(48px,8vw,130px)] md:block" />
      </Section>
      <CallToAction title="Yours could be next." />
    </>
  );
}
