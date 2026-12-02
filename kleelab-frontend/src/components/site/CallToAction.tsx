import Link from 'next/link';
import { AskButton } from '@/components/site/AskButton';
import { Eyebrow } from '@/components/site/Section';
import { Magnetic } from '@/components/lab/Magnetic';
import { RevealText } from '@/components/lab/RevealText';
import { Spotlight } from '@/components/lab/Spotlight';

/** The closing band on most pages: a blueprint panel whose grid lights up under the pointer. */
export function CallToAction({
  title = 'Got something to build?',
  body = 'Tell us what you need, or pick a time for a short first call yourself. It is free, and you are not committing to anything.',
}: {
  title?: string;
  body?: string;
}) {
  return (
    <div data-header="dark">
      <Spotlight className="on-ink bg-prussian-deep px-5 text-chalk sm:px-8">
        <div className="mx-auto max-w-[1320px] py-32 sm:py-44">
          <Eyebrow dark>Free first call · no commitment</Eyebrow>
          <RevealText className="mt-8 max-w-[14ch] font-display text-[clamp(3rem,8.5vw,8.5rem)] font-extrabold leading-[0.86] tracking-[-0.055em]">
            {title}
          </RevealText>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-chalk/70">{body}</p>
          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-3 rounded-full bg-sun py-2 pl-7 pr-2 text-lg font-semibold text-ink no-underline"
              >
                Start a project
                <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-sun transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:rotate-[-45deg]">
                  →
                </span>
              </Link>
            </Magnetic>
            <Link
              href="/book"
              className="rounded-full border border-chalk/30 px-7 py-4 text-lg font-semibold text-chalk no-underline transition-colors hover:border-chalk hover:bg-chalk hover:text-ink"
            >
              Book a free call
            </Link>
            <AskButton size="lg" variant="ghost" className="text-chalk hover:bg-chalk/10">
              Ask a quick question
            </AskButton>
          </div>
        </div>
      </Spotlight>
    </div>
  );
}
