import { useScrollAnimation } from '@hooks/useScrollAnimationOptions';
import { SubscribeForm } from './SubscribeForm';
import '@styles/marketing/subscribe.scss';

const checklistPreview = [
	'Aprobaciones que esperan días a una sola persona',
	'Datos que se copian a mano entre sistemas',
	'Reportes que se arman cada mes desde cero',
];

/** Bloque de captación: guía gratuita a cambio del correo. */
export const LeadMagnetSection = () => {
	const sectionRef = useScrollAnimation({
		animations: [
			{
				selector: '.lead-magnet-fade',
				animation: { opacity: [0, 1], translateY: [40, 0], duration: 900, easing: 'easeOutQuart', staggerDelay: 100 },
			},
		],
		observer: { threshold: 0.2 },
		onlyScrollDown: false,
	});

	return (
		<section className="lead-magnet" id="guia-cuellos-de-botella" ref={sectionRef}>
			<div className="lead-magnet__inner lead-magnet-fade">
				<div className="lead-magnet__glow" aria-hidden="true" />
				<div className="lead-magnet__copy">
					<span className="lead-magnet__eyebrow">Guía gratuita</span>
					<h2>10 señales de que tu operación tiene cuellos de botella</h2>
					<p>
						Un checklist de 5 minutos para detectar dónde se te van el tiempo y el dinero, y qué automatizar
						primero.
					</p>
					<ul className="lead-magnet__preview">
						{checklistPreview.map((item) => (
							<li key={item}>{item}</li>
						))}
						<li className="lead-magnet__more">y 7 señales más…</li>
					</ul>
				</div>
				<div className="lead-magnet__form">
					<SubscribeForm variant="band" />
				</div>
			</div>
		</section>
	);
};
