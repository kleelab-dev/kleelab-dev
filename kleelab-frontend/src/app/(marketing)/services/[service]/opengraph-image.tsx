import { services } from '@/content/services';
import { OG_SIZE, shareCard } from '@/lib/og';

/**
 * The share card for a service page. The alt text is a fixed export, so it
 * names all four; a per-service alt would need generateImageMetadata, which moves the URL.
 */
export const alt = 'KleeLab: websites, online shops, web apps and internal systems';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ service: string }> }) {
  const { service: path } = await params;
  const service = services.find((s) => s.path === path) ?? services[0];
  return shareCard(service.name, service.page.heading);
}
