import { ImageResponse } from 'next/og';
import { LOWER_ARC, NAME, UPPER_ARC, UPRIGHT } from '@/components/ui/Logo';

/** The share card drawn with next/og: a cobalt field, the logo, one headline and the line running off the page. */

export const OG_SIZE = { width: 1200, height: 630 };

/** The brand colours as rgb() strings, because ImageResponse has no Tailwind. */
const PAPER = 'rgb(243 246 252)';
const COBALT = 'rgb(35 64 232)';
const SUN = 'rgb(255 210 63)';

/**
 * The headline face (Familjen Grotesk, semibold), fetched as TrueType because ImageResponse cannot read the
 * woff2 files next/font serves. Without it the card falls back to a plain sans.
 */
async function displayFont(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch('https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@600').then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];
    return url ? await fetch(url).then((r) => r.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

export async function shareCard(title: string, line: string) {
  const display = await displayFont();
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: COBALT,
          color: PAPER,
          fontFamily: display ? 'Familjen Grotesk' : 'sans-serif',
        }}
      >
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{ position: 'absolute', top: 0, left: 0 }}
          fill="none"
          stroke={SUN}
          strokeWidth="28"
        >
          <path d="M1230 110H1010A95 95 0 1 0 1105 205V380A110 110 0 0 1 995 490H-30" />
        </svg>
        <svg width="286" height="58" viewBox="0 0 472.74 96">
          <path fill={PAPER} d={UPRIGHT} />
          <path fill={SUN} d={UPPER_ARC} />
          <path fill={PAPER} d={LOWER_ARC} />
          <path fill={PAPER} d={NAME} />
        </svg>
        <div style={{ display: 'flex', maxWidth: 820, height: 270, fontSize: 104, fontWeight: 600, lineHeight: 0.95, letterSpacing: -4 }}>
          {title}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30 }}>
          <div>{line}</div>
          <div>kleelab.com</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: display ? [{ name: 'Familjen Grotesk', data: display, weight: 600, style: 'normal' }] : undefined },
  );
}
