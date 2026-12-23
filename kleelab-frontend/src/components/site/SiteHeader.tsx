'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { primaryNav } from '@/content/site';
import { useHasSession } from '@/lib/useHasSession';
import { Logo } from '@/components/ui/Logo';
import { ButtonLink } from '@/components/ui/Button';
import css from '@/components/site/site.module.css';

/** Sits on the cobalt field that opens every public page. On small screens the links open as a full sheet. */
export function SiteHeader() {
  const signedIn = useHasSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const wide = window.matchMedia('(min-width: 1041px)');
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return close();
      if (event.key !== 'Tab') return;
      // Keep the keyboard inside the sheet while it covers the page.
      const items = sheetRef.current?.querySelectorAll<HTMLElement>('a, button');
      if (!items?.length) return;
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    closeRef.current?.focus();
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', close);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', close);
      menu?.focus();
    };
  }, [open]);

  const account = signedIn ? { href: '/dashboard', label: 'Dashboard' } : { href: '/login', label: 'Client login' };
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined);

  return (
    <header className="on-ink">
      <nav aria-label="Main" className={clsx(css.nav, css.in, pathname === '/' && css.beside)}>
        <Link href="/" aria-label="KleeLab home">
          <Logo inverted className="h-[30px]" />
        </Link>
        <ul>
          {primaryNav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={current(item.href)}>
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href={account.href}>{account.label}</Link>
          </li>
        </ul>
        <button ref={menuRef} type="button" className={css.menu} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}>
          Menu
        </button>
      </nav>

      {open && (
        <div ref={sheetRef} id="site-menu" role="dialog" aria-modal="true" aria-label="Menu" className={css.sheet}>
          <div className={css.in}>
            <Link href="/" aria-label="KleeLab home" onClick={() => setOpen(false)}>
              <Logo inverted className="h-[30px]" />
            </Link>
            <button ref={closeRef} type="button" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <ul className={css.in}>
            {[...primaryNav, account].map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={current(item.href)} onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div aria-hidden className={css.rule} />
          <div className={clsx(css.in, css.acts)}>
            <ButtonLink href="/contact" variant="paper" size="lg" onClick={() => setOpen(false)}>
              Start a project
            </ButtonLink>
            <Link href="/book" className="txt" onClick={() => setOpen(false)}>
              Book a free call
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
