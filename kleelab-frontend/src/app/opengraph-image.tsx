import { OG_SIZE, shareCard } from '@/lib/og';

/**
 * The picture shown when a page is shared on LinkedIn, WhatsApp, X and the
 * like. Portfolio items replace it with their own cover screenshot.
 */
export const alt = 'KleeLab: websites and systems, built where you can see them';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return shareCard('Built where you can see it.', 'Websites, web apps and internal systems');
}
