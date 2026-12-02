import type { Metadata } from "next";
import Link from "next/link";
import { addOns, services } from "@/content/services";
import { workExamples } from "@/content/work";
import { AskButton } from "@/components/site/AskButton";
import { DashboardShowcase } from "@/components/site/DashboardShowcase";
import { ExampleShot } from "@/components/site/ExampleShot";
import { HeroBuild } from "@/components/lab/HeroBuild";
import { Magnetic } from "@/components/lab/Magnetic";
import { RevealText } from "@/components/lab/RevealText";
import { ServiceIndex } from "@/components/lab/ServiceIndex";
import { Spotlight } from "@/components/lab/Spotlight";
import { TiltCard } from "@/components/lab/TiltCard";

// A preview of the redesign. Kept out of search until it replaces the home page.
export const metadata: Metadata = {
  title: "Redesign preview",
  robots: { index: false, follow: false },
};

const PROMISES = [
  { figure: "1 day", label: "to hear back from us after you get in touch" },
  { figure: "Fixed", label: "price, in writing, before any work starts" },
  {
    figure: "3–6 wks",
    label: "for a typical website, with dates agreed up front",
  },
  { figure: "100%", label: "yours at hand-over: code, accounts and domain" },
];

const FAQS = [
  {
    q: "How do I start a project?",
    a: "Click Start a project and tell us in a few lines what you need. We reply within one working day to set up a free 30-minute call. After the call we send you a written plan with dates and a fixed price. Once you approve it, the work starts and your dashboard opens the same day.",
  },
  {
    q: "How much does a project cost?",
    a: "It depends on what you need, so we give you a price after a short, free first call. You get a fixed price in writing before any work starts.",
  },
  {
    q: "How long does it take?",
    a: "A website is usually three to six weeks. Apps and systems take longer. We agree dates up front and you can watch progress on your dashboard.",
  },
  {
    q: "Do we own it at the end?",
    a: "Yes. Code, accounts, domain and documentation are handed over to you. You can pay us monthly to look after it, or run it yourselves.",
  },
  {
    q: "We are not technical. Is that a problem?",
    a: "Not at all. Most of our clients are not. We explain things in plain words. We only ask you to make decisions, never to understand the technical side.",
  },
];

/** Small mono label; the one eyebrow style on the page. */
function Eyebrow({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <p
      className={`font-mono text-[11px] uppercase tracking-[0.22em] ${dark ? "text-prussian-line" : "text-cobalt"}`}
    >
      {children}
    </p>
  );
}

export default function RedesignPreview() {
  return (
    <>
      <HeroBuild />

      {/* ---------- What we build ---------- */}
      <section className="px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
        <div className="mx-auto max-w-[1320px]">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <Eyebrow>What we build</Eyebrow>
              <RevealText className="mt-6 max-w-[16ch] font-display text-[clamp(2.5rem,5.6vw,5.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
                From a five-page site to the system that runs your week.
              </RevealText>
            </div>
            <Link
              href="/services"
              className="font-mono text-xs uppercase tracking-[0.18em] text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink"
            >
              All services →
            </Link>
          </div>
          <div className="mt-16">
            <ServiceIndex services={services} />
          </div>
        </div>
      </section>

      {/* ---------- Promises ---------- */}
      <section className="border-y border-ink bg-sun px-5 sm:px-8">
        <dl className="mx-auto grid max-w-[1320px] sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((promise, index) => (
            <div
              key={promise.figure}
              className={`py-10 sm:px-6 lg:py-14 ${index > 0 ? "border-t border-ink sm:border-t-0" : ""} ${index % 2 === 1 ? "sm:border-l sm:border-ink" : ""} ${index === 2 ? "lg:border-l lg:border-ink" : ""} ${index >= 2 ? "sm:border-t lg:border-t-0" : ""}`}
            >
              <dt className="font-display text-[clamp(3rem,5vw,4.75rem)] font-extrabold leading-none tracking-[-0.05em]">
                {promise.figure}
              </dt>
              <dd className="mt-3 max-w-[24ch] text-sm leading-snug text-ink/80">
                {promise.label}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- The dashboard ---------- */}
      <section
        data-header="dark"
        className="on-ink relative overflow-hidden bg-prussian-deep px-5 py-28 text-chalk sm:px-8 sm:py-36"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(127,156,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(127,156,255,0.12)_1px,transparent_1px)] [background-size:120px_120px] [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_80%,transparent)]"
        />
        <div className="relative mx-auto max-w-[1320px]">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <div>
              <Eyebrow dark>Your client dashboard</Eyebrow>
              <RevealText className="mt-6 font-display text-[clamp(2.5rem,5.6vw,5.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
                No more <span className="text-sun">“any update?”</span> emails.
              </RevealText>
            </div>
            <p className="max-w-md text-lg leading-relaxed text-chalk/70">
              The moment your project starts you get a private dashboard. It is
              the one place where we tell you how things are going, ask you
              questions and get your approval.
            </p>
          </div>
          <div className="mt-16">
            <DashboardShowcase />
          </div>
        </div>
      </section>

      {/* ---------- Examples ---------- */}
      <section className="px-5 py-28 sm:px-8 sm:py-36">
        <div className="mx-auto max-w-[1320px]">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <Eyebrow>The kind of thing we build</Eyebrow>
              <RevealText className="mt-6 font-display text-[clamp(2.5rem,5.6vw,5.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
                Real problems, tidy tools.
              </RevealText>
              <p className="mt-6 max-w-lg leading-relaxed text-muted">
                Case studies are on their way as projects are handed over. These
                are the shapes of project we take on most often.
              </p>
            </div>
            <Link
              href="/work"
              className="font-mono text-xs uppercase tracking-[0.18em] text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink"
            >
              More examples →
            </Link>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {workExamples.slice(0, 3).map((example) => (
              <TiltCard key={example.code} className="p-5">
                <ExampleShot shot={example.shot} />
                <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  Example · {example.sector}
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight">
                  {example.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {example.body}
                </p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- After launch ---------- */}
      <section className="border-t border-ink bg-white px-5 py-28 sm:px-8 sm:py-36">
        <div className="mx-auto grid max-w-[1320px] gap-14 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Eyebrow>Optional extras</Eyebrow>
            <RevealText className="mt-6 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
              Going live is not the end.
            </RevealText>
            <p className="mt-6 max-w-md leading-relaxed text-muted">
              Look after it yourselves, or let us put it online, host it and
              keep it running well. Add any of these during the project or
              later.
            </p>
            <Link
              href="/care"
              className="mt-8 inline-block font-mono text-xs uppercase tracking-[0.18em] text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink"
            >
              See care plans →
            </Link>
          </div>
          <ol className="border-t border-ink">
            {addOns.map((addOn) => (
              <li
                key={addOn.slug}
                className="grid gap-2 border-b border-ink py-8 sm:grid-cols-[10rem_1fr] sm:gap-8"
              >
                <h3 className="font-display text-2xl font-extrabold tracking-tight">
                  {addOn.name}
                </h3>
                <p className="leading-relaxed text-ink/75">{addOn.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Questions ---------- */}
      <section className="px-5 py-28 sm:px-8 sm:py-36">
        <div className="mx-auto grid max-w-[1320px] gap-14 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <RevealText className="mt-6 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
              Asked before.
            </RevealText>
            <p className="mt-6 max-w-sm leading-relaxed text-muted">
              Something else on your mind? Our assistant knows how we work and
              can answer most questions straight away.
            </p>
            <AskButton className="mt-8" variant="secondary">
              Ask the assistant
            </AskButton>
          </div>
          <div className="border-t border-ink">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group border-b border-ink">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-xl font-bold tracking-tight transition-colors hover:text-cobalt sm:text-2xl">
                  {faq.q}
                  <span aria-hidden className="relative h-4 w-4 shrink-0">
                    <span className="absolute left-0 top-1/2 h-[2px] w-4 -translate-y-1/2 bg-current" />
                    <span className="absolute left-0 top-1/2 h-[2px] w-4 -translate-y-1/2 rotate-90 bg-current transition-transform duration-300 group-open:rotate-0" />
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-7 leading-relaxed text-muted">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Final call ---------- */}
      <div data-header="dark">
        <Spotlight className="on-ink bg-prussian-deep px-5 text-chalk sm:px-8">
          <div className="mx-auto max-w-[1320px] py-32 sm:py-44">
            <Eyebrow dark>Free first call · no commitment</Eyebrow>
            <RevealText className="mt-8 font-display text-[clamp(3.25rem,10vw,10rem)] font-extrabold leading-[0.85] tracking-[-0.055em]">
              Got something <span className="text-sun">to build?</span>
            </RevealText>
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
            </div>
          </div>
        </Spotlight>
      </div>
    </>
  );
}
