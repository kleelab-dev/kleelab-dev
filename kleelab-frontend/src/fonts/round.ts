import localFont from 'next/font/local';

/** Gabarito extra bold, the rounder face of the home page's first headlines. Only pages that import it fetch it. */
export const round = localFont({ src: './gabarito-800.woff2', weight: '800', display: 'swap' });
