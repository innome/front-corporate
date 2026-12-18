import { useState, type FormEvent } from 'react';
import InfoData from '@database/info';
import { ContactError } from '@components/contact/ContactError';
import { sendContact } from '@components/contact/sendContact';
import { SUBSCRIBE_ENDPOINT } from '@components/marketing/SubscribeForm';
import '@styles/contact/contact-form.scss';

interface ContactFormData {
	name: string;
	email: string;
	company: string;
	message: string;
}

const initialForm: ContactFormData = {
	name: '',
	email: '',
	company: '',
	message: '',
};

const CONTACT_EMAIL = InfoData.contactRed.email;

export const ContactForm = () => {
	const [formData, setFormData] = useState<ContactFormData>(initialForm);
	const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
	const [error, setError] = useState('');

	const handleChange = (field: keyof ContactFormData, value: string) => {
		setFormData((current) => ({ ...current, [field]: value }));
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const website = (event.currentTarget.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';

		setStatus('loading');
		setError('');
		try {
			await sendContact({ form: 'contact', ...formData, website });
		} catch (cause) {
			setStatus('idle');
			setError((cause as Error).message);
			return;
		}

		// Registra el contacto en Brevo para la secuencia de seguimiento.
		// El mensaje ya llegó: si esto falla, la persona no tiene que hacer nada.
		void fetch(SUBSCRIBE_ENDPOINT, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			keepalive: true,
			body: JSON.stringify({
				email: formData.email,
				name: formData.name,
				company: formData.company,
				source: 'contact',
				website,
				page: window.location.pathname,
			}),
		}).catch(() => undefined);

		setStatus('success');
	};

	if (status === 'success') {
		return (
			<p className="contact-form__success" role="status">
				<strong>Recibimos tu mensaje.</strong> Te respondemos en menos de 24 horas hábiles a {formData.email}.
			</p>
		);
	}

	return (
		<form className="contact-form" onSubmit={handleSubmit}>
			<input type="text" name="website" className="contact-form__honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />

			<div className="contact-form__grid">
				<div className="contact-form__field">
					<label htmlFor="contact-name">Nombre *</label>
					<input
						id="contact-name"
						type="text"
						name="name"
						required
						value={formData.name}
						onChange={(e) => handleChange('name', e.target.value)}
						placeholder="Tu nombre"
						autoComplete="name"
					/>
				</div>
				<div className="contact-form__field">
					<label htmlFor="contact-email">Correo electrónico *</label>
					<input
						id="contact-email"
						type="email"
						name="email"
						required
						value={formData.email}
						onChange={(e) => handleChange('email', e.target.value)}
						placeholder="tu@empresa.com"
						autoComplete="email"
					/>
				</div>
				<div className="contact-form__field contact-form__field--full">
					<label htmlFor="contact-company">Empresa</label>
					<input
						id="contact-company"
						type="text"
						name="company"
						value={formData.company}
						onChange={(e) => handleChange('company', e.target.value)}
						placeholder="Nombre de tu empresa"
						autoComplete="organization"
					/>
				</div>
				<div className="contact-form__field contact-form__field--full">
					<label htmlFor="contact-message">Mensaje *</label>
					<textarea
						id="contact-message"
						name="message"
						required
						rows={5}
						value={formData.message}
						onChange={(e) => handleChange('message', e.target.value)}
						placeholder="Cuéntanos qué proceso quieres mejorar o qué proyecto tienes en mente..."
					/>
				</div>
			</div>
			<p className="contact-form__note">
				Tu mensaje llega a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Después te
				enviaremos por correo información relacionada con tu consulta; puedes darte de baja en cualquier
				momento.
			</p>
			{error && <ContactError message={error} />}
			<button type="submit" className="contact-form__submit" disabled={status === 'loading'}>
				{status === 'loading' ? 'Enviando...' : 'Enviar mensaje'}
			</button>
		</form>
	);
};
