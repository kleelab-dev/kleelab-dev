import { clsx } from 'clsx';

/**
 * A drawn browser window: one address line, then the page.
 * Purely a frame; the caller decides whether the contents are hidden from screen readers.
 */
export function BrowserFrame({ url, children, className }: { url?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx('overflow-hidden rounded-tl-[28px] bg-white text-ink', className)}>
      <div className="flex h-7 items-center bg-grid pl-6 pr-3">
        {url ? <span className="min-w-0 truncate text-[10px] text-[var(--soft)]">{url}</span> : <span className="h-1 w-10 rounded-full bg-white" />}
      </div>
      {children}
    </div>
  );
}
