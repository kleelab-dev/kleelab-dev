'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { primaryNav } from '@/content/site';
import { services } from '@/content/services';
import { useHasSession } from '@/lib/useHasSession';
import { Logo } from '@/components/ui/Logo';
import { ButtonLink } from '@/components/ui/Button';
import css from '@/components/site/site.module.css';

/** One logo curve per service, in the order they are listed. */
const SHAPES = ['M0 0A48 48 0 0 1 48 48H0Z', 'M0 0H48A48 48 0 0 1 0 48Z', 'M24 0H48V24A24 24 0 0 1 24 48H0V24A24 24 0 0 1 24 0Z', 'M48 0V48H0A48 48 0 0 1 48 0Z'];
const SHAPE_FILLS = ['fill-cobalt', 'fill-sun', 'fill-sky', 'fill-prussian'];

/**
 * A white bar that floats over every public page. On wide screens Services
 * drops a short list; on small ones the bar itself grows to hold the links.
 */
export function SiteHeader() {
  const signedIn = useHasSession();
  const pathname = usePathname();
  const [open, setOpen] = useState<'menu' | 'services' | null>(null);
  const barRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const servicesRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const close = () => {
    clearTimeout(timer.current);
    setOpen(null);
  };
  // A short wait, so the list does not flash as the mouse crosses the bar.
  const hover = (next: 'services' | null) => (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), next ? 90 : 220);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia('(min-width: 1141px)');
    const shut = () => setOpen(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        (open === 'menu' ? menuRef : servicesRef).current?.focus();
        return shut();
      }
      if (event.key !== 'Tab' || open !== 'menu') return;
      // Keep the keyboard inside the bar while the menu covers the page.
      const items = [...(barRef.current?.querySelectorAll<HTMLElement>('a, button') ?? [])].filter((item) => item.offsetParent);
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    if (open === 'menu') document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', shut);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', shut);
    };
  }, [open]);

  const account = signedIn ? { href: '/dashboard', label: 'Dashboard' } : { href: '/login', label: 'Client login' };
  const links = [...primaryNav, account];
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined);

  return (
    <header>
      <div aria-hidden className={css.shade} data-open={open ?? undefined} onClick={close} />
      <nav ref={barRef} aria-label="Main" className={css.bar}>
        <div className={css.row}>
          <Link href="/" aria-label="KleeLab home" onClick={close}>
            <Logo className="h-[30px]" />
          </Link>

          <ul className={css.links}>
            {links.map((item) =>
              item.href === '/services' ? (
                <li
                  key={item.href}
                  className={css.kinds}
                  onPointerEnter={hover('services')}
                  onPointerLeave={hover(null)}
                  onBlur={(event) => {
                    if (open === 'services' && !event.currentTarget.contains(event.relatedTarget)) close();
                  }}
                >
                  <Link href={item.href} aria-current={current(item.href)} onClick={close}>
                    {item.label}
                  </Link>
                  <button
                    ref={servicesRef}
                    type="button"
                    aria-label="Show our services"
                    aria-expanded={open === 'services'}
                    aria-controls="services-list"
                    onClick={() => {
                      clearTimeout(timer.current);
                      setOpen(open === 'services' ? null : 'services');
                    }}
                  >
                    <svg viewBox="0 0 12 12" aria-hidden>
                      <path d="M2 4l4 4 4-4" />
                    </svg>
                  </button>
                  <div id="services-list" className={css.drop} data-open={open === 'services' || undefined}>
                    <ul>
                      {services.map((service, n) => (
                        <li key={service.slug}>
                          <Link href={`/services/${service.path}`} aria-current={current(`/services/${service.path}`)} onClick={close}>
                            <svg viewBox="0 0 48 48" aria-hidden>
                              <path className={SHAPE_FILLS[n % 4]} d={SHAPES[n % 4]} />
                            </svg>
                            {service.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} aria-current={current(item.href)} onClick={close}>
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <ButtonLink href="/contact" className={clsx(css.start, 'bg-cobalt hover:bg-ink')} onClick={close}>
            Start a project
          </ButtonLink>

          <button
            ref={menuRef}
            type="button"
            className={css.toggle}
            aria-label="Menu"
            aria-expanded={open === 'menu'}
            aria-controls="site-menu"
            onClick={() => setOpen(open === 'menu' ? null : 'menu')}
          >
            <span aria-hidden />
          </button>
        </div>

        <div id="site-menu" className={css.fold} data-open={open === 'menu' || undefined}>
          <div>
            <ul>
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={current(item.href)} onClick={close}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ButtonLink href="/contact" size="lg" className="w-full bg-cobalt" onClick={close}>
              Start a project
            </ButtonLink>
            <Link href="/book" className={css.call} onClick={close}>
              Book a free call
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
