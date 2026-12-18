import { PageHero } from '@components/layout/PageHero';
import { PersonalizeForm } from '@components/personalize/PersonalizeForm';
import { Footer } from '@components/Footer';
import { BOOKING_URL } from '@data/booking';

export const PersonalizePage = () => (
	<main>
		<PageHero
			eyebrow="Consultoría gratuita"
			title="Personaliza tu consultoría"
			subtitle="Cuéntanos un poco sobre tu caso y llegamos a la llamada con ideas para tu empresa. Te toma un minuto."
		/>
		<div className="personalize-page">
			<div className="contact-page__form-card">
				<PersonalizeForm />
			</div>
			<p className="personalize-page__skip">
				¿Prefieres contarnos en la llamada? <a href={BOOKING_URL}>Elige día y hora</a>
			</p>
		</div>
		<Footer showIntro={false} />
	</main>
);
