import { ROUTES } from '@components/navbar/nav-data';
import { useScrollAnimation } from '@hooks/useScrollAnimationOptions';
import '@styles/layout/page-cta.scss';
import '@styles/shared/cta-button.scss';

interface PageCtaProps {
	title?: string;
	subtitle?: string;
}

export const PageCta = ({
	title = '¿Listo para empezar?',
	subtitle = 'Cuéntanos qué proceso quieres mejorar. En una llamada de 30 minutos te decimos cómo lo resolveríamos.',
}: PageCtaProps) => {
	const sectionRef = useScrollAnimation({
		animations: [
			{
				selector: '.page-cta-fade',
				animation: { opacity: [0, 1], translateY: [40, 0], duration: 900, easing: 'easeOutQuart', staggerDelay: 100 },
			},
		],
		observer: { threshold: 0.2 },
		onlyScrollDown: false,
	});

	return (
		<section className="page-cta" ref={sectionRef}>
			<div className="page-cta__inner page-cta-fade">
				<div className="page-cta__glow" aria-hidden="true" />
				<h2>{title}</h2>
				<p>{subtitle}</p>
				<div className="page-cta__actions">
					<a href={ROUTES.contacto} className="nival-cta nival-cta--primary page-cta__button">
						Agenda una llamada <span aria-hidden="true">→</span>
					</a>
					<a href={ROUTES.casos} className="page-cta__link">
						Ver casos de éxito
					</a>
				</div>
			</div>
		</section>
	);
};
