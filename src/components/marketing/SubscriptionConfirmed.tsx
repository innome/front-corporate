import { PageHero } from '@components/layout/PageHero';
import { PageCta } from '@components/layout/PageCta';
import { Footer } from '@components/Footer';

/** Página a la que llega el usuario tras confirmar su suscripción en el correo de Brevo. */
export const SubscriptionConfirmed = () => (
	<main>
		<PageHero
			eyebrow="Suscripción confirmada"
			title="¡Listo! Ya estás dentro"
			subtitle="En unos minutos te llega la guía «10 señales de que tu operación tiene cuellos de botella». Si no la ves, revisa la carpeta de promociones o spam."
		/>
		<PageCta
			title="¿Ya detectaste un cuello de botella?"
			subtitle="Cuéntanos cuál es. En una llamada de 30 minutos te decimos cómo lo resolveríamos."
		/>
		<Footer showIntro={false} />
	</main>
);
