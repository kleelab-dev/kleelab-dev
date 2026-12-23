import { clsx } from 'clsx';
import { PortfolioImage } from '@/components/site/PortfolioImage';
import Link from 'next/link';
import { formatPrice, type PortfolioItem } from '@/lib/portfolio';

/** One portfolio item: the cover screenshot, its name and the price or client. Compact keeps the summary to two lines. */
export function PortfolioCard({
  item,
  priority = false,
  compact = false,
}: {
  item: PortfolioItem;
  priority?: boolean;
  compact?: boolean;
}) {
  const cover = item.images[0];
  return (
    <article className="group relative">
      <Link href={`/portfolio/${item.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-grid" tabIndex={-1} aria-hidden>
        {cover && (
          <PortfolioImage
            src={cover.url}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-top"
            priority={priority}
          />
        )}
      </Link>
      <h3 className="mt-6 font-display text-[length:var(--t-2)] font-semibold leading-[1.05] tracking-[-0.035em]">
        <Link href={`/portfolio/${item.slug}`} className="decoration-4 underline-offset-[0.16em] after:absolute after:inset-0 group-hover:underline">
          {item.title}
        </Link>
      </h3>
      <p className={clsx('mt-3 max-w-[52ch] text-lg leading-relaxed text-[var(--soft)]', compact && 'line-clamp-2')}>{item.summary}</p>
      <p className="mt-3 font-semibold">
        {item.kind === 'for_sale'
          ? item.sold
            ? 'Sold'
            : item.price_cents
              ? `Ready-made, from ${formatPrice(item.price_cents, item.currency)}${item.delivery_days ? `, ready in ${item.delivery_days} days` : ''}`
              : 'No longer available'
          : `Built for ${item.client_name ?? 'a client'}`}
        {item.sector && <span className="font-normal text-[var(--soft)]"> {item.sector}</span>}
      </p>
    </article>
  );
}
