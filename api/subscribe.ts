/**
 * Vercel Function: guarda un contacto en Brevo.
 *
 * - source "newsletter": suscripción desde el sitio. Pide confirmación por correo
 *   (doble opt-in) antes de agregar a la lista "Leads web".
 * - source "contact": quien llenó el formulario de contacto. Se agrega directo a la
 *   lista "Contacto web", que dispara la secuencia de seguimiento.
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   BREVO_API_KEY            Clave de API de Brevo (obligatoria).
 *   BREVO_LIST_LEADS_ID      ID numérico de la lista "Leads web".
 *   BREVO_LIST_CONTACT_ID    ID numérico de la lista "Contacto web".
 *   BREVO_DOI_TEMPLATE_ID    ID de la plantilla de confirmación (doble opt-in).
 *   BREVO_DOI_REDIRECT_URL   Opcional. Página tras confirmar. Por defecto /suscripcion-confirmada.
 */

const BREVO_API = 'https://api.brevo.com/v3';
const DEFAULT_REDIRECT = 'https://www.niyval.com/suscripcion-confirmada';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_FIELD_LENGTH = 200;

export type SubscribeSource = 'newsletter' | 'contact';

export interface SubscribePayload {
	email?: unknown;
	name?: unknown;
	company?: unknown;
	source?: unknown;
	consent?: unknown;
	/** Campo trampa: los humanos lo dejan vacío. */
	website?: unknown;
	/** Página desde la que se suscribió, para segmentar. */
	page?: unknown;
}

export interface BrevoEnv {
	BREVO_API_KEY?: string;
	BREVO_LIST_LEADS_ID?: string;
	BREVO_LIST_CONTACT_ID?: string;
	BREVO_DOI_TEMPLATE_ID?: string;
	BREVO_DOI_REDIRECT_URL?: string;
}

export interface SubscribeResult {
	status: number;
	body: { ok: boolean; message: string };
}

const text = (value: unknown): string =>
	typeof value === 'string' ? value.trim().slice(0, MAX_FIELD_LENGTH) : '';

const toId = (value: string | undefined): number | null => {
	const id = Number(value);
	return Number.isInteger(id) && id > 0 ? id : null;
};

const fail = (status: number, message: string): SubscribeResult => ({ status, body: { ok: false, message } });

/** Lógica principal, separada del handler para poder probarla sin Vercel. */
export async function handleSubscribe(
	payload: SubscribePayload,
	env: BrevoEnv,
	fetchImpl: typeof fetch = fetch,
): Promise<SubscribeResult> {
	// Bots: responder como si todo saliera bien, sin guardar nada.
	if (text(payload.website)) {
		return { status: 200, body: { ok: true, message: 'ok' } };
	}

	const email = text(payload.email).toLowerCase();
	if (!EMAIL_PATTERN.test(email)) {
		return fail(400, 'Escribe un correo válido.');
	}

	const source: SubscribeSource = payload.source === 'contact' ? 'contact' : 'newsletter';
	if (source === 'newsletter' && payload.consent !== true) {
		return fail(400, 'Necesitamos tu autorización para enviarte correos.');
	}

	const apiKey = env.BREVO_API_KEY;
	const listId = toId(source === 'contact' ? env.BREVO_LIST_CONTACT_ID : env.BREVO_LIST_LEADS_ID);
	if (!apiKey || !listId) {
		console.error('[subscribe] Faltan variables de entorno de Brevo para', source);
		return fail(500, 'No pudimos registrar tu correo. Inténtalo más tarde.');
	}

	const name = text(payload.name);
	const attributes: Record<string, string> = { ORIGEN: source === 'contact' ? 'Formulario de contacto' : 'Suscripción web' };
	if (name) attributes.FIRSTNAME = name;
	const company = text(payload.company);
	if (company) attributes.EMPRESA = company;
	const page = text(payload.page);
	if (page) attributes.PAGINA = page;

	const headers = {
		'api-key': apiKey,
		'content-type': 'application/json',
		accept: 'application/json',
	};

	let response: Response;
	if (source === 'newsletter') {
		const templateId = toId(env.BREVO_DOI_TEMPLATE_ID);
		if (!templateId) {
			console.error('[subscribe] Falta BREVO_DOI_TEMPLATE_ID');
			return fail(500, 'No pudimos registrar tu correo. Inténtalo más tarde.');
		}
		response = await fetchImpl(`${BREVO_API}/contacts/doubleOptinConfirmation`, {
			method: 'POST',
			headers,
			body: JSON.stringify({
				email,
				attributes,
				includeListIds: [listId],
				templateId,
				redirectionUrl: env.BREVO_DOI_REDIRECT_URL || DEFAULT_REDIRECT,
			}),
		});
	} else {
		response = await fetchImpl(`${BREVO_API}/contacts`, {
			method: 'POST',
			headers,
			body: JSON.stringify({ email, attributes, listIds: [listId], updateEnabled: true }),
		});
	}

	if (!response.ok) {
		const detail = await response.text().catch(() => '');
		console.error('[subscribe] Brevo respondió', response.status, detail);
		return fail(502, 'No pudimos registrar tu correo. Inténtalo más tarde.');
	}

	return {
		status: 200,
		body: {
			ok: true,
			message:
				source === 'newsletter'
					? 'Revisa tu correo y confirma tu suscripción para recibir la guía.'
					: 'Contacto registrado.',
		},
	};
}

const json = (result: SubscribeResult): Response =>
	new Response(JSON.stringify(result.body), {
		status: result.status,
		headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
	});

export async function POST(request: Request): Promise<Response> {
	let payload: SubscribePayload;
	try {
		payload = (await request.json()) as SubscribePayload;
	} catch {
		return json(fail(400, 'Solicitud inválida.'));
	}

	try {
		return json(await handleSubscribe(payload, process.env as BrevoEnv));
	} catch (error) {
		console.error('[subscribe] Error inesperado', error);
		return json(fail(500, 'No pudimos registrar tu correo. Inténtalo más tarde.'));
	}
}
