import { clsx } from 'clsx';
import { NeedForm } from '@/components/site/NeedForm';
import css from '@/components/site/site.module.css';

/** The close on most pages: the line has come out straight, and you write on it. Runs into the footer. */
export function CallToAction({
  title = 'Got something to build?',
  body = 'The first call is free, and you are not committing to anything.',
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className={clsx('on-ink', css.close)}>
      <div className={css.in}>
        <h2 className={clsx(title.length > 28 && css.long)}>{title}</h2>
      </div>
      <NeedForm>{body}</NeedForm>
    </section>
  );
}
