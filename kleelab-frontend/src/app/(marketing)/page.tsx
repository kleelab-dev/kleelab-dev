import type { Metadata } from "next";
import Link from "next/link";
import { clsx } from "clsx";
import { addOns, services } from "@/content/services";
import { processStages } from "@/content/site";
import { getPortfolio, type PortfolioItem } from "@/lib/portfolio";
import { AskButton } from "@/components/site/AskButton";
import { CallToAction } from "@/components/site/CallToAction";
import { PortfolioImage } from "@/components/site/PortfolioImage";
import { Questions } from "@/components/site/Questions";
import { DashboardBoard } from "@/components/home/DashboardBoard";
import { HeroTiles } from "@/components/home/HeroTiles";
import { ServiceStrip } from "@/components/home/ServiceStrip";
import { StageStory } from "@/components/home/StageStory";
import css from "@/components/site/site.module.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const FAQS = [
  {
    q: "How do I start a project?",
    a: "Click Start a project and tell us in a few lines what you need. We reply within one working day to set up a free 30-minute call. After the call we send you a written plan with dates and a fixed price. Once you approve it, the work starts and your dashboard opens the same day.",
  },
  {
    q: "How do I sign up for the dashboard?",
    a: "You do not need to sign up. When your project starts, we create your account and email you a link to choose a password. After that, sign in any time with Client login at the top of this page. If the link has run out or you forget your password, use Forgot it? on the sign-in page, or just ask us.",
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

/** Two finished projects to show: client work first, then sites that are ready to buy. */
function pickWork(items: PortfolioItem[]) {
  const shown = items.filter((item) => item.images.length > 0);
  const work = shown.filter((item) => item.kind === "work");
  return work.length >= 2
    ? { title: "Two we have built.", items: work.slice(0, 2) }
    : { title: "From our portfolio.", items: [...work, ...shown.filter((item) => item.kind !== "work")].slice(0, 2) };
}

export default async function HomePage() {
  const work = pickWork(await getPortfolio());

  // The questions answered on this page, so search and AI answer engines can quote them.
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqData).replace(/</g, "\\u003c"),
        }}
      />
      <HeroTiles />

      <ServiceStrip
        services={services.map(({ slug, path, name, summary, timeline }) => ({ slug, path, name, summary, timeline }))}
      />

      <StageStory stages={processStages.map(({ name, short, youDo }) => ({ name, short, youDo }))} />

      {/* ---------- What we promise, as an agreement ---------- */}
      <section className={css.deal} aria-label="What we promise">
        <div className={css.in}>
          <p className={css.say}>
            You hear back within <b>one day</b>. Your price is <b>fixed in writing</b> before any work starts. A typical website
            takes <b>three to six weeks</b>, with dates agreed up front. At hand-over, the code, accounts and domain are{" "}
            <b>all yours</b>.
          </p>
          <div className={css.sign} aria-hidden="true">
            <div>
              <svg viewBox="0 0 330 120" aria-hidden="true">
                <path d="M20 14C18 40 16 70 14 94C16 78 42 38 62 18C50 34 36 50 22 57C40 54 46 92 62 92C80 92 100 22 88 12C76 8 76 92 94 92C110 92 128 64 116 55C102 48 100 92 120 92C136 92 154 64 142 55C128 48 126 92 148 92C176 92 200 26 188 12C174 6 176 70 170 84C164 97 153 91 161 84C172 79 186 94 202 92C214 90 222 56 244 58C222 50 210 92 228 92C240 92 246 72 246 58C244 74 242 92 256 92C274 90 290 22 278 12C266 8 266 70 268 84C272 96 294 94 294 76C294 62 278 62 272 74C284 86 304 80 324 66" />
              </svg>
              <i />
              <span>KleeLab</span>
            </div>
            <div>
              <i />
              <span>You</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- The dashboard ---------- */}
      <section className={css.dash}>
        <div className={clsx(css.in, css.top)}>
          <h2 className={css.h}>Your dashboard shows what is left to untangle.</h2>
          <p>
            The straight part is finished. The loose part is still to do. When you answer something we are waiting on, the line
            moves. Try it on this example.
          </p>
        </div>
        <DashboardBoard stages={processStages.map((stage) => stage.name)} />
      </section>

      {/* ---------- Work ---------- */}
      <section className={css.work}>
        {work.items.length > 0 && <h2 className={css.h}>{work.title}</h2>}
        {work.items.map((item, i) => (
          <figure key={item.slug} className={i ? css.w2 : css.w1}>
            <Link href={`/portfolio/${item.slug}`} className={css.shot} tabIndex={-1} aria-hidden="true">
              <PortfolioImage src={item.images[0].url} alt="" fill sizes="(min-width: 821px) 67vw, 92vw" />
            </Link>
            <figcaption>
              <h3>
                <Link href={`/portfolio/${item.slug}`}>{item.title}</Link>
              </h3>
              <p>{item.summary}</p>
            </figcaption>
          </figure>
        ))}
        <p className={css.more}>
          <span>We are often asked for</span> online booking for a clinic, a member portal for a community group, an online shop for a
          maker <span>or</span> a job tracker to replace the shared spreadsheet.
        </p>
        <p className={css.moreLinks}>
          <Link href="/portfolio" className="txt">
            See the portfolio
          </Link>
          <Link href="/work" className="txt">
            More examples
          </Link>
        </p>
      </section>

      {/* ---------- After launch ---------- */}
      <section className={clsx("on-ink", css.care)}>
        <svg className={css.ring} viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" />
          <g>
            <circle cx="96" cy="50" r="2.6" />
            <circle cx="96" cy="50" r="2.6" />
          </g>
        </svg>
        <h2 className={css.h}>Going live is not the end.</h2>
        <div className="relative">
          <ol>
            {addOns.map((addOn) => (
              <li key={addOn.slug}>
                <h3>{addOn.name}</h3>
                <p>{addOn.summary}</p>
              </li>
            ))}
          </ol>
          <p className={css.careLink}>
            <Link href="/care" className="txt">
              See care plans
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- Questions ---------- */}
      <section className={clsx(css.faq, css.in)}>
        <h2 className={css.h}>Asked before</h2>
        <Questions items={FAQS} />
        <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4">
          <p className="text-[var(--soft)]">Something else on your mind?</p>
          <AskButton>Ask the assistant</AskButton>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
