import { clsx } from 'clsx';

/** A list where every item starts with a short piece of the line. */
export function Ticks({ items, tone = 'cobalt', className }: { items: React.ReactNode[]; tone?: 'cobalt' | 'sun'; className?: string }) {
  return (
    <ul className={clsx('grid gap-3.5', className)}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-4 leading-relaxed">
          <span aria-hidden className={clsx('mt-[0.6em] h-[5px] w-5 shrink-0 rounded-full', tone === 'sun' ? 'bg-sun' : 'bg-cobalt')} />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Points told as a short run of statements, stepping in from the left like the line does. */
export function Statements({ items, inverted = false, ordered = false, className }: { items: { heading: string; body: string }[]; inverted?: boolean; ordered?: boolean; className?: string }) {
  const List = ordered ? 'ol' : 'div';
  const Item = ordered ? 'li' : 'div';
  return (
    <List className={clsx('grid gap-y-[clamp(38px,5vw,76px)]', className)}>
      {items.map((item, i) => (
        <Item key={item.heading} className={clsx('max-w-3xl', i % 3 === 1 && 'md:ml-[16%]', i % 3 === 2 && 'md:ml-[32%]')}>
          <h3 className="font-display text-[length:var(--t-2)] font-semibold leading-[1.05] tracking-[-0.035em]">{item.heading}</h3>
          <p className={clsx('mt-3 max-w-[52ch] text-lg leading-relaxed', inverted ? 'text-chalk' : 'text-[var(--soft)]')}>{item.body}</p>
        </Item>
      ))}
    </List>
  );
}
