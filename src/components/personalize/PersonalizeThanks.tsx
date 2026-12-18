import { PageHero } from '@components/layout/PageHero';
import { Footer } from '@components/Footer';
import { BOOKING_URL } from '@data/booking';
import '@styles/shared/cta-button.scss';

/** Página a la que llega el usuario después de enviar el cuestionario. */
export const PersonalizeThanks = () => (
	<main>
		<PageHero
			eyebrow="Recibimos tus respuestas"
			title="Ahora elige día y hora"
			subtitle="Solo falta agendar la videollamada. Prepararemos la consultoría con lo que nos contaste."
		>
			<a href={BOOKING_URL} className="nival-cta nival-cta--primary">
				Elegir día y hora
			</a>
		</PageHero>
		<Footer showIntro={false} />
	</main>
);
