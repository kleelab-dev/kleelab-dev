import { SITE_URL } from '@/lib/site';
import type { Metadata } from 'next';
import { PortfolioImage } from '@/components/site/PortfolioImage';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { clsx } from 'clsx';
import { CallToAction } from '@/components/site/CallToAction';
import { DemoButton, PortfolioEnquiry, PortfolioView } from '@/components/site/PortfolioActions';
import { Ticks } from '@/components/site/Ticks';
import pageCss from '@/components/site/site.module.css';
import { Section } from '@/components/site/Section';
import { formatPrice, getPortfolioItem, shareImage, type PortfolioItem } from '@/lib/portfolio';

const BASE = SITE_URL;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { preview }] = await Promise.all([params, searchParams]);
  const item = await getPortfolioItem(slug, preview);
  if (!item) return { title: 'Not found' };
  const cover = item.images[0];
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/portfolio/${item.slug}` },
    // A draft seen through its preview link must never reach a search engine.
    robots: item.preview ? { index: false, follow: false } : undefined,
    openGraph: {
      type: 'website',
      title: item.title,
      description: item.summary,
      url: `/portfolio/${item.slug}`,
      images: cover ? [{ ...shareImage(cover), alt: cover.alt }] : undefined,
    },
    twitter: { card: cover ? 'summary_large_image' : 'summary' },
  };
}

/** What search engines read: a product with its offer for a ready-made site, a creative work otherwise. */
function structuredData(item: PortfolioItem) {
  const url = `${BASE}/portfolio/${item.slug}`;
  const image = item.images.map((i) => i.url);
  if (item.kind === 'for_sale') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: item.title,
      description: item.summary,
      url,
      image,
      category: item.sector ?? 'Website',
      brand: { '@type': 'Brand', name: 'KleeLab' },
      ...(item.price_cents
        ? {
            offers: {
              '@type': 'Offer',
              url,
              price: (item.price_cents / 100).toFixed(2),
              priceCurrency: item.currency,
              availability: item.sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
              seller: { '@type': 'Organization', name: 'KleeLab' },
            },
          }
        : {}),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: item.title,
    description: item.summary,
    url,
    image,
    creator: { '@type': 'Organization', name: 'KleeLab' },
    ...(item.client_name ? { sourceOrganization: { '@type': 'Organization', name: item.client_name } } : {}),
    ...(item.published_at ? { datePublished: item.published_at } : {}),
    keywords: item.tags.join(', ') || undefined,
  };
}

export default async function PortfolioItemPage({ params, searchParams }: Props) {
  const [{ slug }, { preview }] = await Promise.all([params, searchParams]);
  const item = await getPortfolioItem(slug, preview);
  if (!item) notFound();

  const forSale = item.kind === 'for_sale';
  const [cover, ...rest] = item.images;
  const paragraphs = (item.body ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so text from the editor can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(item)).replace(/</g, '\\u003c') }}
      />
      {!item.preview && <PortfolioView slug={item.slug} />}

      <section className={clsx('on-ink', pageCss.page, 'pb-[clamp(48px,6vw,96px)]')}>
        <div className={pageCss.in}>
          {item.preview && (
            <p role="status" className="mb-8 w-fit rounded-full bg-sun px-5 py-2 text-sm font-semibold text-ink">
              Preview. Visitors cannot see this yet.
            </p>
          )}
          <h1 className={clsx(item.title.length > 18 && pageCss.long)}>{item.title}</h1>
          <p className="mt-8 max-w-[44ch] text-[length:var(--t-3)] leading-snug">{item.summary}</p>
          <p className="mt-5 font-semibold">
            {forSale ? (item.sold ? 'Ready-made site, sold' : 'Ready-made site') : 'Site we built'}
            {item.sector && `, ${item.sector}`}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
            {item.demo_url && <DemoButton slug={item.slug} url={item.demo_url} count={!item.preview} />}
            <Link href="/portfolio" className="txt">
              Back to the portfolio
            </Link>
          </div>
        </div>
      </section>

      {cover && (
        // The cover hangs over the edge of the field and runs off the right of the page.
        <div className="bg-[linear-gradient(rgb(var(--cobalt))_50%,transparent_50%)] pl-[var(--gut)]">
          <PortfolioImage
            src={cover.url}
            alt={cover.alt}
            width={cover.width ?? 1600}
            height={cover.height ?? 1000}
            sizes="100vw"
            // A full-page capture shows its top part; the rest is in the demo.
            className="h-auto max-h-[80vh] w-full rounded-tl-[var(--curve)] bg-grid object-cover object-top"
            priority
          />
        </div>
      )}

      <Section>
        <div className="grid gap-x-[clamp(40px,7vw,130px)] gap-y-16 lg:grid-cols-[1fr_400px]">
          <div className="min-w-0">
            {paragraphs.length > 0 && (
              <div className="max-w-measure space-y-5 text-lg leading-relaxed">
                {paragraphs.map((p, n) => (
                  <p key={n} className="whitespace-pre-line">{p}</p>
                ))}
              </div>
            )}

            {forSale && (item.includes.length > 0 || item.customisable.length > 0) && (
              <div className="mt-16 grid gap-12 sm:grid-cols-2">
                {item.includes.length > 0 && <List title="What you get" items={item.includes} />}
                {item.customisable.length > 0 && <List title="We change to suit you" items={item.customisable} />}
              </div>
            )}

            {rest.length > 0 && (
              <div className="mt-16 grid items-start gap-8 sm:grid-cols-2">
                {rest.map((image) => (
                  <figure key={image.url}>
                    <PortfolioImage
                      src={image.url}
                      alt={image.alt}
                      width={image.width ?? 1200}
                      height={image.height ?? 750}
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      className="h-auto w-full bg-grid"
                    />
                    {image.alt && <figcaption className="mt-3 text-sm text-[var(--soft)]">{image.alt}</figcaption>}
                  </figure>
                ))}
              </div>
            )}

            {item.tags.length > 0 && <p className="mt-14 text-[var(--soft)]">Built with {item.tags.join(', ')}</p>}
          </div>

          <aside className="grid content-start gap-12 lg:sticky lg:top-10">
            {forSale ? (
              <div>
                {item.price_cents ? (
                  <>
                    <p className="font-display text-[length:var(--t-2)] font-semibold leading-none tracking-[-0.035em]">
                      From {formatPrice(item.price_cents, item.currency)}
                    </p>
                    <p className="mt-4 text-lg leading-relaxed text-[var(--soft)]">
                      {item.delivery_days && `Ready in ${item.delivery_days} working days. `}
                      {item.exclusive ? 'Sold once only. It is yours alone.' : 'Sold more than once, changed for each buyer.'}
                    </p>
                  </>
                ) : (
                  <p className="text-lg leading-relaxed">
                    This one has been sold. Tell us about your business and we will build you something like it.
                  </p>
                )}
              </div>
            ) : (
              item.client_name && (
                <p className="font-display text-[length:var(--t-2)] font-semibold leading-tight tracking-[-0.035em]">Built for {item.client_name}</p>
              )
            )}
            {!item.preview && <PortfolioEnquiry slug={item.slug} title={item.title} forSale={forSale && !item.sold} />}
          </aside>
        </div>
      </Section>

      <CallToAction title={forSale ? 'Not quite right?' : 'Want one of your own?'} body="Tell us what you need, or pick a time for a short first call. It is free, and you are not committing to anything." />
    </>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="font-display text-[length:var(--t-2)] font-semibold leading-tight tracking-[-0.035em]">{title}</h2>
      <Ticks items={items} className="mt-5" />
    </div>
  );
}
