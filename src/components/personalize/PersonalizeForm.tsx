import { useEffect, useState, type FormEvent } from 'react';
import InfoData from '@database/info';
import '@styles/contact/contact-form.scss';
import '@styles/personalize/personalize.scss';

const CONTACT_EMAIL = InfoData.contactRed.email;
const FORM_ACTION = `https://formsubmit.co/${CONTACT_EMAIL}`;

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
	const [company, setCompany] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [nextUrl, setNextUrl] = useState('');

	useEffect(() => {
		setNextUrl(`${window.location.origin}/personaliza/gracias`);

		// Al volver con "atrás" el navegador puede restaurar la página con el botón bloqueado.
		const restore = () => setIsSubmitting(false);
		window.addEventListener('pageshow', restore);
		return () => window.removeEventListener('pageshow', restore);
	}, []);

	const toggleInterest = (interest: string) => {
		setSelected((current) =>
			current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest],
		);
	};

	const handleSubmit = (_event: FormEvent<HTMLFormElement>) => setIsSubmitting(true);

	return (
		<form className="contact-form personalize-form" action={FORM_ACTION} method="POST" onSubmit={handleSubmit}>
			<input type="hidden" name="_next" value={nextUrl} />
			<input type="hidden" name="_captcha" value="false" />
			<input type="hidden" name="_template" value="table" />
			<input
				type="hidden"
				name="_subject"
				value={`Consultoría personalizada${company.trim() ? ` — ${company.trim()}` : ''}`}
			/>
			<input type="text" name="_honey" className="contact-form__honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />
			{/* FormSubmit recibe las opciones marcadas en un solo campo. */}
			<input type="hidden" name="Qué quiere revisar" value={selected.join(', ')} />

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
							<input type="radio" name="Empleados" value={size} />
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
						name="ERP, CRM y otros sistemas"
						placeholder="Escribe los nombres, o «ninguno»"
						autoComplete="off"
					/>
				</div>
				<div className="contact-form__field contact-form__field--full">
					<label htmlFor="personalize-case">Cuéntanos tu caso</label>
					<textarea
						id="personalize-case"
						name="Caso"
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
						value={company}
						onChange={(event) => setCompany(event.target.value)}
						autoComplete="organization"
						placeholder="Nombre de tu empresa"
					/>
				</div>
			</div>

			<p className="contact-form__note">Usamos estos datos solo para preparar la consultoría.</p>
			<button type="submit" className="contact-form__submit" disabled={isSubmitting || !nextUrl}>
				{isSubmitting ? 'Enviando...' : 'Enviar y elegir hora'}
			</button>
		</form>
	);
};
