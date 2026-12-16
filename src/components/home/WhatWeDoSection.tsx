import { ROUTES } from '@components/navbar/nav-data';
import { useScrollAnimation } from '@hooks/useScrollAnimationOptions';
import '@styles/home/what-we-do.scss';

const pillars = [
	{
		number: '01',
		title: 'Cuellos de botella',
		description:
			'Aprobaciones que se atascan, información repartida en hojas de cálculo y procesos que dependen de una sola persona.',
		solution: 'Rediseñamos el flujo y lo llevamos a software a la medida.',
		href: '/soluciones/software-a-la-medida',
	},
	{
		number: '02',
		title: 'Procesos repetitivos',
		description:
			'Tu equipo pasa horas copiando datos entre sistemas, armando reportes a mano y corrigiendo errores.',
		solution: 'Los automatizamos con integraciones e IA donde de verdad suma.',
		href: '/soluciones/automatizacion-procesos',
	},
	{
		number: '03',
		title: 'Costos operativos altos',
		description:
			'Pagas licencias que no encajan, horas de trabajo manual y un equipo de IT que no da abasto.',
		solution: 'Sistemas que escalan sin sumar gente y un equipo técnico cuando lo necesitas.',
		href: '/soluciones/tercerizacion-estrategica',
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
				<span className="what-we-do__eyebrow">Qué resolvemos</span>
				<h2>¿Tu operación se ve así?</h2>
				<p>Estos son los problemas que más frenan a las empresas. Así los resolvemos en NIYVAL.</p>
			</header>

			<div className="what-we-do__grid">
				{pillars.map((pillar) => (
					<a key={pillar.number} href={pillar.href} className="what-we-do__card what-we-do-fade">
						<span className="what-we-do__number">{pillar.number}</span>
						<h3>{pillar.title}</h3>
						<p>{pillar.description}</p>
						<p className="what-we-do__solution">{pillar.solution}</p>
						<span className="what-we-do__arrow">Cómo lo resolvemos →</span>
					</a>
				))}
			</div>

		</section>
	);
};
