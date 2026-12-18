const CONTACT_ENDPOINT = '/api/contact';
const TIMEOUT_MS = 15000;
const GENERIC_ERROR = 'No pudimos enviar tu mensaje.';

export interface ContactMessage {
	form: 'contact' | 'personalize';
	name: string;
	email: string;
	company: string;
	message: string;
	/** Campo trampa contra bots. */
	website: string;
	interests?: string[];
	teamSize?: string;
	systems?: string;
}

/** Envía el formulario. Lanza un Error con un texto que se puede mostrar a la persona. */
export async function sendContact(message: ContactMessage): Promise<void> {
	let response: Response;
	try {
		response = await fetch(CONTACT_ENDPOINT, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(message),
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
	} catch {
		throw new Error(GENERIC_ERROR);
	}

	const data = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
	if (!response.ok || !data?.ok) throw new Error(data?.message || GENERIC_ERROR);
}
