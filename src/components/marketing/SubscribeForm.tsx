import { useId, useState, type FormEvent } from 'react';
import '@styles/marketing/subscribe.scss';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface SubscribeFormProps {
	/** "band": formulario grande del bloque de la guía. "compact": una línea, para el footer. */
	variant?: 'band' | 'compact';
	buttonLabel?: string;
}

export const SUBSCRIBE_ENDPOINT = '/api/subscribe';

export const SubscribeForm = ({ variant = 'band', buttonLabel = 'Quiero la guía' }: SubscribeFormProps) => {
	const fieldId = useId();
	const [email, setEmail] = useState('');
	const [consent, setConsent] = useState(false);
	const [status, setStatus] = useState<Status>('idle');
	const [message, setMessage] = useState('');

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		const website = (form.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';

		if (!consent) {
			setStatus('error');
			setMessage('Marca la casilla para autorizar el envío de correos.');
			return;
		}

		setStatus('loading');
		setMessage('');

		try {
			const response = await fetch(SUBSCRIBE_ENDPOINT, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					email,
					consent,
					website,
					source: 'newsletter',
					page: window.location.pathname,
				}),
			});
			const data = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;

			if (!response.ok || !data?.ok) {
				throw new Error(data?.message || 'No pudimos registrar tu correo. Inténtalo más tarde.');
			}

			setStatus('success');
			setMessage(data.message || 'Revisa tu correo y confirma tu suscripción.');
			setEmail('');
			setConsent(false);
		} catch (error) {
			setStatus('error');
			setMessage(error instanceof Error ? error.message : 'No pudimos registrar tu correo. Inténtalo más tarde.');
		}
	};

	if (status === 'success') {
		return (
			<p className={`subscribe-form__success subscribe-form__success--${variant}`} role="status">
				<span aria-hidden="true">✓</span> {message}
			</p>
		);
	}

	return (
		<form className={`subscribe-form subscribe-form--${variant}`} onSubmit={handleSubmit} noValidate>
			<input
				type="text"
				name="website"
				className="subscribe-form__honey"
				tabIndex={-1}
				autoComplete="off"
				aria-hidden="true"
			/>
			<div className="subscribe-form__row">
				<label htmlFor={`${fieldId}-email`} className="subscribe-form__label">
					Correo de trabajo
				</label>
				<input
					id={`${fieldId}-email`}
					type="email"
					required
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="tu@empresa.com"
					autoComplete="email"
					className="subscribe-form__input"
				/>
				<button type="submit" className="subscribe-form__button" disabled={status === 'loading'}>
					{status === 'loading' ? 'Enviando…' : buttonLabel}
				</button>
			</div>
			<label className="subscribe-form__consent">
				<input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
				<span>
					Acepto recibir correos de NIYVAL con ideas para reducir costos operativos. Puedo darme de baja cuando
					quiera.
				</span>
			</label>
			{status === 'error' && (
				<p className="subscribe-form__error" role="alert">
					{message}
				</p>
			)}
		</form>
	);
};
