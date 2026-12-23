import Link from 'next/link';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ComponentProps } from 'react';

type Variant = 'primary' | 'secondary' | 'sun' | 'paper' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

// A button is a short piece of the line: it stretches when you point at it.
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold no-underline transition-[background-color,color,padding] duration-300 ease-[cubic-bezier(.23,1,.32,1)] disabled:opacity-50';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-paper hover:bg-cobalt',
  secondary: 'bg-grid text-ink hover:bg-ink hover:text-paper',
  sun: 'bg-sun text-ink',
  /** For cobalt and navy fields. */
  paper: 'bg-paper text-ink',
  ghost: 'text-ink underline decoration-[3px] underline-offset-[6px] hover:decoration-[5px]',
  danger: 'bg-danger-soft text-danger hover:bg-danger hover:text-white',
};

const SIZES: Record<Size, string> = {
  sm: 'min-h-9 px-4 py-1.5 text-sm hover:px-5',
  md: 'min-h-11 px-5 py-2.5 text-[0.95rem] hover:px-7',
  lg: 'min-h-14 px-[30px] py-3 text-[1.0625rem] hover:px-11',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return twMerge(clsx(BASE, VARIANTS[variant], SIZES[size], className));
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
