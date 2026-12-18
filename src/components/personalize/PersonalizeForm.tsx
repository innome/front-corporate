import { useState, type FormEvent } from 'react';
import { ContactError } from '@components/contact/ContactError';
import { sendContact } from '@components/contact/sendContact';
import '@styles/contact/contact-form.scss';
import '@styles/personalize/personalize.scss';

const teamSizes = ['1 a 10', '11 a 50', '51 a 200', 'Más de 200'];

const interests = [
	'Conectar sistemas',
	'Automatizar tareas manuales',
	'Reportes e indicadores',
	'Software a la medida',
	'Aún no lo sé',
];

/** Cuestionario opcional previo a la consultoría: solo nombre y correo son obligatorios. */
export const PersonalizeForm = () => {
	const [selected, setSelected] = useState<string[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState('');

	const toggleInterest = (interest: string) => {
		setSelected((current) =>
			current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest],
		);
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const field = (name: string) => String(data.get(name) ?? '');

		setIsSubmitting(true);
		setError('');
		try {
			await sendContact({
				form: 'personalize',
				name: field('name'),
				email: field('email'),
				company: field('company'),
				message: field('message'),
				interests: selected,
				teamSize: field('teamSize'),
				systems: field('systems'),
				website: field('website'),
			});
			window.location.assign('/personalize/thanks');
		} catch (cause) {
			setError((cause as Error).message);
		}
		setIsSubmitting(false);
	};

	return (
		<form className="contact-form personalize-form" onSubmit={handleSubmit}>
			<input type="text" name="website" className="contact-form__honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />

			<fieldset className="personalize-form__group">
				<legend>¿Qué te gustaría revisar?</legend>
				<p className="personalize-form__hint">Puedes marcar varias opciones.</p>
				<div className="personalize-form__options">
					{interests.map((interest) => (
						<label key={interest} className="personalize-form__option">
							<input
								type="checkbox"
								checked={selected.includes(interest)}
								onChange={() => toggleInterest(interest)}
							/>
							<span>{interest}</span>
						</label>
					))}
				</div>
			</fieldset>

			<fieldset className="personalize-form__group">
				<legend>¿Cuántas personas trabajan en tu empresa?</legend>
				<div className="personalize-form__options">
					{teamSizes.map((size) => (
						<label key={size} className="personalize-form__option">
							<input type="radio" name="teamSize" value={size} />
							<span>{size}</span>
						</label>
					))}
				</div>
			</fieldset>

			<div className="contact-form__grid">
				<div className="contact-form__field contact-form__field--full">
					<label htmlFor="personalize-systems">¿Qué ERP, CRM u otros sistemas usan?</label>
					<input
						id="personalize-systems"
						type="text"
						name="systems"
						placeholder="Escribe los nombres, o «ninguno»"
						autoComplete="off"
					/>
				</div>
				<div className="contact-form__field contact-form__field--full">
					<label htmlFor="personalize-case">Cuéntanos tu caso</label>
					<textarea
						id="personalize-case"
						name="message"
						rows={4}
						placeholder="¿Qué proceso les quita más tiempo hoy?"
					/>
				</div>
				<div className="contact-form__field">
					<label htmlFor="personalize-name">Nombre *</label>
					<input id="personalize-name" type="text" name="name" required autoComplete="name" placeholder="Tu nombre" />
				</div>
				<div className="contact-form__field">
					<label htmlFor="personalize-email">Correo electrónico *</label>
					<input
						id="personalize-email"
						type="email"
						name="email"
						required
						autoComplete="email"
						placeholder="tu@empresa.com"
					/>
				</div>
				<div className="contact-form__field contact-form__field--full">
					<label htmlFor="personalize-company">Empresa</label>
					<input
						id="personalize-company"
						type="text"
						name="company"
						autoComplete="organization"
						placeholder="Nombre de tu empresa"
					/>
				</div>
			</div>

			<p className="contact-form__note">Usamos estos datos solo para preparar la consultoría.</p>
			{error && <ContactError message={error} />}
			<button type="submit" className="contact-form__submit" disabled={isSubmitting}>
				{isSubmitting ? 'Enviando...' : 'Enviar y elegir hora'}
			</button>
		</form>
	);
};
