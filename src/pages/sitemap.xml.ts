import type { APIRoute } from 'astro';
import { absoluteUrl, getSitemapPaths } from '../seo/site';

/** Sitemap generado en el build con todas las páginas públicas. */
export const GET: APIRoute = () => {
	const urls = getSitemapPaths()
		.map((path) => `\t<url>\n\t\t<loc>${absoluteUrl(path)}</loc>\n\t</url>`)
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

	return new Response(body, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	});
};
