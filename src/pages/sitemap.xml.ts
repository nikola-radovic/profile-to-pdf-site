import { address, inSearch, pages } from '../pages.ts';

export function GET(): Response {
  const urls = pages
    .filter(inSearch)
    .map((page) => `  <url><loc>${address(page)}</loc><lastmod>${page.modified}</lastmod></url>\n`)
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
