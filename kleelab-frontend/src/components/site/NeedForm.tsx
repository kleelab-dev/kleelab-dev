'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { AskButton } from '@/components/site/AskButton';
import css from '@/components/site/site.module.css';

/** Kept in the tab only, never in the address, because people type personal things here. */
export const NEED_KEY = 'kleelab:need';

/** One field on the finished line. What is typed here is waiting in the enquiry form on /contact. */
export function NeedForm({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [need, setNeed] = useState('');
  return (
    <form
      action="/contact"
      onSubmit={(event) => {
        event.preventDefault();
        try {
          if (need.trim()) sessionStorage.setItem(NEED_KEY, need.trim());
        } catch {
          // Storage is off: the enquiry form simply opens empty.
        }
        router.push('/contact');
      }}
    >
      <div className={`${css.in} ${css.need}`}>
        <label htmlFor="need">Tell us what you need</label>
        <input
          id="need"
          autoComplete="off"
          maxLength={1000}
          placeholder="An online shop for my bakery"
          value={need}
          onChange={(event) => setNeed(event.target.value)}
        />
      </div>
      <div className={css.straight} aria-hidden="true" />
      <div className={`${css.in} ${css.send}`}>
        <Button type="submit" variant="paper" size="lg">
          Start a project
        </Button>
        <Link href="/book" className="txt">
          Book a free call
        </Link>
        <AskButton variant="ghost" size="lg" className="px-0 text-paper hover:px-0">
          Ask a quick question
        </AskButton>
        <p>{children}</p>
      </div>
    </form>
  );
}
