import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The logo and drawings used in KleeLab's emails, at /email/<name>.png.
 * The backend's services/email.py links to them by name, so a file that has
 * been sent must keep its name: old emails still load it.
 *
 * They are built once, from src/app/email/_images. Any other name is a 404.
 */
export const dynamic = 'force-static';
export const dynamicParams = false;

const DIR = join(process.cwd(), 'src', 'app', 'email', '_images');

export function generateStaticParams() {
  return readdirSync(DIR).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return new Response(new Uint8Array(readFileSync(join(DIR, file))), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' },
  });
}
