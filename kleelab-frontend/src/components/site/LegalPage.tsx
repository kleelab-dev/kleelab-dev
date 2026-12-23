import type { LegalDocument } from '@/content/legal';
import { PageHero, Section } from '@/components/site/Section';

/**
 * Renders text with any [[placeholder]] picked out in yellow, so a missing
 * company name or an undecided clause is impossible to miss before launch.
 */
function Text({ children }: { children: string }) {
  return children.split(/(\[\[.+?\]\])/).map((part, index) =>
    part.startsWith('[[') && part.endsWith(']]') ? (
      <mark key={index} className="rounded bg-sun px-1 tabular-nums text-[0.85em] text-ink">
        {part.slice(2, -2)}
      </mark>
    ) : (
      part
    ),
  );
}

export function LegalPage({ doc }: { doc: LegalDocument }) {
  return (
    <>
      <PageHero title={doc.title} intro={doc.summary}>
        <p className="mt-6 text-sm">Updated {doc.updated}</p>
      </PageHero>
      <Section tone="white">
        <div className="max-w-measure space-y-14 lg:ml-[clamp(26px,6vw,110px)]">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-[length:var(--t-2)] font-semibold leading-tight tracking-[-0.035em]">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 leading-relaxed text-ink-soft">
                  <Text>{paragraph}</Text>
                </p>
              ))}
              {section.list && (
                <ul className="mt-4 grid gap-2.5">
                  {section.list.map((item) => (
                    <li key={item} className="flex gap-3 leading-relaxed text-ink-soft">
                      <span className="mt-3 h-[5px] w-4 shrink-0 rounded-full bg-cobalt" aria-hidden />
                      <span>
                        <Text>{item}</Text>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
