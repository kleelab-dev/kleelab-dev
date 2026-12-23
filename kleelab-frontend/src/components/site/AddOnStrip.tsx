import { addOns } from '@/content/services';
import css from '@/components/site/site.module.css';
import { ServiceSketch } from '@/components/site/ServiceSketch';
import { Ticks } from '@/components/site/Ticks';

/** The three things we can do after launch, drawn along one line that crosses the page. */
export function AddOnStrip({ title, intro, note, children }: { title: string; intro?: string; note?: string; children?: React.ReactNode }) {
  return (
    <section className="on-ink overflow-x-clip bg-prussian-deep py-[clamp(80px,9vw,150px)] text-chalk">
      <div className={css.in}>
        <div className="grid gap-x-[clamp(28px,5vw,90px)] gap-y-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <h2 className={css.h}>{title}</h2>
          {intro && <p className="max-w-[46ch] text-lg leading-relaxed">{intro}</p>}
        </div>
        <ul className="mt-[clamp(48px,6vw,96px)] grid gap-y-20 md:grid-cols-3">
          {addOns.map((addOn) => (
            <li key={addOn.slug}>
              {/* On wide screens the three drawings share one unbroken line. */}
              <div className="max-md:max-w-[300px]">
                <ServiceSketch slug={addOn.slug} run="both" className="text-sun" />
              </div>
              <div className="mt-8 md:pr-10">
                <h3 className="font-display text-[length:var(--t-2)] font-semibold leading-none tracking-[-0.035em]">{addOn.name}</h3>
                <p className="mt-4 text-lg leading-relaxed">{addOn.summary}</p>
                <Ticks items={addOn.includes} tone="sun" className="mt-6" />
              </div>
            </li>
          ))}
        </ul>
        {note && <p className="mt-14 text-lg">{note}</p>}
        {children && <div className="mt-14">{children}</div>}
      </div>
    </section>
  );
}
