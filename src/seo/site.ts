import { solucionesPages, capacidadesPages } from '../data/pages-content';

/** Dominio canónico del sitio. niyval.com redirige aquí. */
export const SITE_URL = 'https://www.niyval.com';

export const DEFAULT_DESCRIPTION =
	'Desarrollamos software a la medida, automatización e integraciones para empresas en Colombia, Venezuela, España y Andorra. Agenda una llamada con NIYVAL.';

/**
 * Convierte una ruta en URL absoluta y canónica: sin barra final (salvo la home),
 * porque el sitio responde igual con y sin ella y Google debe ver una sola versión.
 */
export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) return path;
	const clean = path.replace(/\/index\.html$/, '').replace(/\/+$/, '');
	return clean ? `${SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}` : `${SITE_URL}/`;
}

/** Todas las rutas públicas, para el sitemap. */
export function getSitemapPaths(): string[] {
	return [
		'/',
		'/soluciones',
		'/capacidades',
		'/productos',
		'/casos',
		'/nosotros',
		'/proceso',
		'/contacto',
		...solucionesPages.map((page) => `/soluciones/${page.slug}`),
		...capacidadesPages.map((page) => `/capacidades/${page.slug}`),
	];
}
