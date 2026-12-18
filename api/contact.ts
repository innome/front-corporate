/**
 * Vercel Function: envía por Brevo (correo transaccional) lo que llega de los
 * formularios de /contacto y /personalize. El destinatario es fijo y las respuestas
 * van a quien llenó el formulario. No agrega contactos a ninguna lista.
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   BREVO_API_KEY      Clave de API de Brevo (obligatoria, la misma de api/subscribe).
 *   CONTACT_TO_EMAIL   Opcional. Buzón que recibe los mensajes.
 *   CONTACT_FROM_EMAIL Opcional. Remitente verificado en Brevo.
 */

const BREVO_EMAIL_API = 'https://api.brevo.com/v3/smtp/email';
const DEFAULT_TO = 'ninovalera@niyval.com';
const DEFAULT_FROM = 'info@niyval.com';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_SHORT = 200;
const MAX_LONG = 5000;
const BREVO_TIMEOUT_MS = 8000;
const SEND_ERROR = 'No pudimos enviar tu mensaje.';

export interface ContactPayload {
	form?: unknown;
	name?: unknown;
	email?: unknown;
	company?: unknown;
	message?: unknown;
	/** Solo /personalize. */
	interests?: unknown;
	teamSize?: unknown;
	systems?: unknown;
	/** Campo trampa: los humanos lo dejan vacío. */
	website?: unknown;
}

export interface ContactEnv {
	BREVO_API_KEY?: string;
	CONTACT_TO_EMAIL?: string;
	CONTACT_FROM_EMAIL?: string;
}

export interface ContactResult {
	status: number;
	body: { ok: boolean; message: string };
}

const fail = (status: number, message: string): ContactResult => ({ status, body: { ok: false, message } });

const longText = (value: unknown): string => (typeof value === 'string' ? value.trim().slice(0, MAX_LONG) : '');

/** Una sola línea: estos valores pueden ir en el asunto. */
const shortText = (value: unknown): string => longText(value).replace(/\s+/g, ' ').slice(0, MAX_SHORT);

const escapeHtml = (value: string): string =>
	value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');

/** Lógica principal, separada del handler para poder probarla sin Vercel. */
export async function handleContact(
	payload: ContactPayload,
	env: ContactEnv,
	fetchImpl: typeof fetch = fetch,
): Promise<ContactResult> {
	// Bots: responder como si todo saliera bien, sin enviar nada.
	if (shortText(payload.website)) {
		return { status: 200, body: { ok: true, message: 'ok' } };
	}

	const isPersonalize = payload.form === 'personalize';
	const name = shortText(payload.name);
	const email = shortText(payload.email);
	const company = shortText(payload.company);
	const message = longText(payload.message);

	if (!name) return fail(400, 'Escribe tu nombre.');
	if (!EMAIL_PATTERN.test(email)) return fail(400, 'Escribe un correo válido.');
	if (!isPersonalize && !message) return fail(400, 'Escribe tu mensaje.');

	if (!env.BREVO_API_KEY) {
		console.error('[contact] Falta BREVO_API_KEY');
		return fail(500, SEND_ERROR);
	}

	const interests = Array.isArray(payload.interests)
		? payload.interests.slice(0, 10).map(shortText).filter(Boolean).join(', ')
		: '';

	const rows = (
		[
			['Nombre', name],
			['Correo', email],
			['Empresa', company],
			['Qué quiere revisar', interests],
			['Personas en la empresa', shortText(payload.teamSize)],
			['ERP, CRM y otros sistemas', shortText(payload.systems)],
			[isPersonalize ? 'Caso' : 'Mensaje', message],
		] as const
	).filter(([, value]) => value);

	const subject = isPersonalize
		? `Consultoría personalizada: ${company || name}`
		: `Nuevo contacto web: ${name}`;

	const htmlContent = `<table cellpadding="10" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px;color:#212230">${rows
		.map(
			([label, value]) =>
				`<tr><th align="left" valign="top" style="border:1px solid #dfe4f0;background:#ebeff7">${label}</th><td style="border:1px solid #dfe4f0">${escapeHtml(value).replace(/\r?\n/g, '<br>')}</td></tr>`,
		)
		.join('')}</table>`;

	const response = await fetchImpl(BREVO_EMAIL_API, {
		method: 'POST',
		headers: {
			'api-key': env.BREVO_API_KEY,
			'content-type': 'application/json',
			accept: 'application/json',
		},
		signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
		body: JSON.stringify({
			sender: { name: 'Web NIYVAL', email: env.CONTACT_FROM_EMAIL || DEFAULT_FROM },
			to: [{ email: env.CONTACT_TO_EMAIL || DEFAULT_TO }],
			replyTo: { email, name },
			subject,
			htmlContent,
			textContent: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
			tags: [isPersonalize ? 'personalize' : 'contacto'],
		}),
	});

	if (!response.ok) {
		const detail = await response.text().catch(() => '');
		console.error('[contact] Brevo respondió', response.status, detail);
		return fail(502, SEND_ERROR);
	}

	return { status: 200, body: { ok: true, message: 'Mensaje enviado.' } };
}

const json = (result: ContactResult): Response =>
	new Response(JSON.stringify(result.body), {
		status: result.status,
		headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
	});

export async function POST(request: Request): Promise<Response> {
	let payload: ContactPayload | null;
	try {
		payload = (await request.json()) as ContactPayload | null;
	} catch {
		payload = null;
	}
	if (!payload || typeof payload !== 'object') return json(fail(400, 'Solicitud inválida.'));

	try {
		return json(await handleContact(payload, process.env as ContactEnv));
	} catch (error) {
		console.error('[contact] Error inesperado', error);
		return json(fail(500, SEND_ERROR));
	}
}
