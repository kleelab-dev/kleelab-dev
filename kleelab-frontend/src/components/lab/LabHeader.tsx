'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { primaryNav } from '@/content/site';
import { useHasSession } from '@/lib/useHasSession';

/**
 * Floating pill header. Reads the section underneath it (any ancestor with
 * data-header="dark") and flips between chalk-on-Prussian and ink-on-paper.
 */
export function LabHeader() {
  const signedIn = useHasSession();
  const [dark, setDark] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      const under = document
        .elementsFromPoint(window.innerWidth / 2, 40)
        .find((el) => !el.closest('[data-lab-header]'));
      setDark(Boolean(under?.closest('[data-header="dark"]')));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const account = signedIn ? { href: '/dashboard', label: 'Dashboard' } : { href: '/login', label: 'Client login' };
  const onDark = dark && !open;

  return (
    <header data-lab-header className={clsx('fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5', onDark && 'on-ink')}>
      <div
        className={clsx(
          'mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-6 rounded-full pl-5 pr-2 transition-[background-color,color,box-shadow,border-color] duration-500',
          onDark ? 'text-chalk' : 'text-ink',
          scrolled || open
            ? onDark
              ? 'border border-chalk/10 bg-prussian-deep/60 backdrop-blur-xl'
              : 'border border-ink/10 bg-paper/75 shadow-[0_10px_30px_-18px_rgba(6,18,61,0.4)] backdrop-blur-xl'
            : 'border border-transparent',
        )}
      >
        <Link href="/" aria-label="KleeLab home" className="font-display text-xl font-extrabold tracking-tight no-underline">
          Klee<span className={onDark ? 'text-sun' : 'text-cobalt'}>Lab</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'rounded-full px-3.5 py-2 text-sm font-medium no-underline transition-colors',
                onDark ? 'text-chalk/75 hover:bg-chalk/10 hover:text-chalk' : 'text-ink/70 hover:bg-ink/5 hover:text-ink',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={account.href}
            className={clsx(
              'hidden px-3 font-mono text-[11px] uppercase tracking-[0.16em] no-underline lg:block',
              onDark ? 'text-chalk/70 hover:text-chalk' : 'text-ink/70 hover:text-ink',
            )}
          >
            {account.label}
          </Link>
          <Link
            href="/contact"
            className="hidden rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-ink no-underline transition-transform hover:-translate-y-px sm:inline-flex"
          >
            Start a project
          </Link>
          <button
            type="button"
            className={clsx(
              'grid h-10 w-10 place-items-center rounded-full lg:hidden',
              onDark ? 'bg-chalk/10' : 'bg-ink/5',
            )}
            aria-expanded={open}
            aria-controls="lab-mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden className="relative block h-3 w-5">
              <span className={clsx('absolute left-0 h-[2px] w-5 rounded bg-current transition-transform duration-300', open ? 'top-[5px] rotate-45' : 'top-0')} />
              <span className={clsx('absolute left-0 h-[2px] w-5 rounded bg-current transition-transform duration-300', open ? 'top-[5px] -rotate-45' : 'top-[10px]')} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="lab-mobile-nav"
          aria-label="Main"
          className="kl-rise mx-auto mt-2 max-w-[1320px] rounded-[1.75rem] border border-ink/10 bg-paper p-5 shadow-xl lg:hidden"
        >
          <ul>
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-line py-3.5 font-display text-2xl font-bold text-ink no-underline"
                >
                  {item.label}
                  <span className="font-mono text-xs text-cobalt">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid gap-3">
            <Link href="/contact" className="rounded-full bg-sun py-3.5 text-center font-semibold text-ink no-underline">
              Start a project
            </Link>
            <Link href={account.href} className="rounded-full border border-ink py-3.5 text-center font-semibold text-ink no-underline">
              {account.label}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
