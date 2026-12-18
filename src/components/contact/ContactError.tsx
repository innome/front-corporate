import InfoData from '@database/info';

/** Aviso de fallo con una salida: escribir directo al correo. */
export const ContactError = ({ message }: { message: string }) => {
	const { email } = InfoData.contactRed;

	return (
		<p className="contact-form__error" role="alert">
			{message} Tus datos siguen aquí: inténtalo de nuevo o escríbenos a{' '}
			<a href={`mailto:${email}`}>{email}</a>.
		</p>
	);
};
