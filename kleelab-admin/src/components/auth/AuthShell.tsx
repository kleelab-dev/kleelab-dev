import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

/** Every sign-in style page: the promise on a cobalt field with the line running through it, the form on white. */
export function AuthShell({ title, intro, children }: { title: string; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-white text-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="on-ink relative flex flex-col justify-between overflow-hidden rounded-br-[64px] bg-cobalt px-6 pb-14 pt-7 text-paper sm:px-12 lg:rounded-br-[180px] lg:pb-16 lg:pt-12">
        <svg
          viewBox="0 0 600 900"
          preserveAspectRatio="xMaxYMid slice"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          aria-hidden="true"
        >
          <path d="M-40 250H310A150 150 0 0 1 460 400V520A110 110 0 0 0 570 630H680" fill="none" stroke="currentColor" strokeWidth="38" className="text-sun" />
        </svg>
        <Link href="/" className="relative w-fit no-underline" aria-label="KleeLab home">
          <Logo inverted className="h-[30px]" />
        </Link>
        <div className="relative mt-10 max-w-md lg:mt-0">
          <h1 className="font-display text-4xl font-semibold leading-none sm:text-5xl lg:text-6xl">{title}</h1>
          {intro && <p className="mt-5 text-lg leading-7 text-paper/90">{intro}</p>}
        </div>
      </div>
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md [&>:first-child]:mt-0">
          {children}
          <p className="mt-10">
            <Link href="/" className="txt text-sm">
              Back to kleelab.com
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-tl-[20px] bg-danger-soft px-4 py-3 text-sm text-danger">
      {children}
    </p>
  );
}

