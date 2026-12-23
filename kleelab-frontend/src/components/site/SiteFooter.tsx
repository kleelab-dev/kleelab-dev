import Link from 'next/link';
import { clsx } from 'clsx';
import { footerNav, studio } from '@/content/site';
import { Logo } from '@/components/ui/Logo';
import css from '@/components/site/site.module.css';

export function SiteFooter() {
  return (
    <footer className={clsx('on-ink', css.foot, css.in)}>
      <div>
        <Link href="/" aria-label="KleeLab home" className="inline-block">
          <Logo inverted className="h-9" />
        </Link>
        <p className="mt-6 max-w-[36ch]">
          We design and build websites and systems for organisations and businesses around the world, and you watch every step from
          your own dashboard.
        </p>
        <a href={`mailto:${studio.email}`} className="txt mt-6 inline-block">
          {studio.email}
        </a>
        <p className="mt-10">
          © {new Date().getFullYear()} {studio.name}
        </p>
      </div>
      <nav aria-label="Footer">
        {footerNav.map((group) => (
          <div key={group.heading}>
            <h2 className="mb-2 font-semibold">{group.heading}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </footer>
  );
}
