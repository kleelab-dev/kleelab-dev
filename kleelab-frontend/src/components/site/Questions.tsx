'use client';

import { clsx } from 'clsx';
import { Fragment, useId, useState } from 'react';
import css from '@/components/site/site.module.css';

/** Questions down one side, one large answer on the other. On phones the answer opens under its question. */
export function Questions({ items }: { items: { q: string; a: string }[] }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  return (
    <div className={css.qa}>
      {items.map((item, i) => (
        <Fragment key={item.q}>
          <button type="button" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => setOpen(i)}>
            {item.q}
          </button>
          <p id={`${id}-${i}`} className={clsx(css.answer, item.a.length > 170 && css.lengthy)} hidden={i !== open}>
            {item.a}
          </p>
        </Fragment>
      ))}
    </div>
  );
}
