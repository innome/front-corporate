import { ROUTES } from '@components/navbar/nav-data';
import { useScrollAnimation } from '@hooks/useScrollAnimationOptions';
import '@styles/home/what-we-do.scss';

const pillars = [
	{
		number: '01',
		title: 'Software a la medida',
		description: 'Sistemas hechos para tu operación, no al revés. Del diseño al despliegue.',
		href: '/soluciones/software-a-la-medida',
	},
	{
		number: '02',
		title: 'Tercerización estratégica',
		description: 'Un equipo de NIYVAL embebido en tu día a día para sostener y hacer crecer tu IT.',
		href: ROUTES.soluciones,
	},
	{
		number: '03',
		title: 'Automatización e IA',
		description: 'Menos tareas manuales y más tiempo para lo importante, con IA donde de verdad suma.',
		href: '/soluciones/automatizacion-procesos',
	},
];

export const WhatWeDoSection = () => {
	const sectionRef = useScrollAnimation({
		animations: [
			{
				selector: '.what-we-do-fade',
				animation: { opacity: [0, 1], translateY: [40, 0], duration: 800, easing: 'easeOutQuart', staggerDelay: 120 },
			},
		],
		observer: { threshold: 0.15 },
		onlyScrollDown: false,
	});

	return (
		<section className="what-we-do" id="que-hacemos" ref={sectionRef}>
			<header className="what-we-do__header what-we-do-fade">
				<span className="what-we-do__eyebrow">Qué hacemos</span>
				<h2>Convertimos procesos complejos en software simple</h2>
				<p>Tres formas de trabajar con NIYVAL, según lo que tu empresa necesita hoy.</p>
			</header>

			<div className="what-we-do__grid">
				{pillars.map((pillar) => (
					<a key={pillar.number} href={pillar.href} className="what-we-do__card what-we-do-fade">
						<span className="what-we-do__number">{pillar.number}</span>
						<h3>{pillar.title}</h3>
						<p>{pillar.description}</p>
						<span className="what-we-do__arrow">Ver más →</span>
					</a>
				))}
			</div>

		</section>
	);
};
