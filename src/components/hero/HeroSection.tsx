import { useEffect, useRef } from 'react';
// Components
import { FlowPulseBackground } from '@components/animations/FlowAnimationSection';
import { PUNCH_URL, ROUTES } from '@components/navbar/nav-data';
import { caseStudies } from '@data/company-content';
// Hooks
import { useScrollAnimation } from '@hooks/useScrollAnimationOptions';
// Styles
import '@styles/hero/hero-section.scss';
import '@styles/shared/cta-button.scss';

const punchSchedule = [
	{ time: '07:00', name: 'Jiu-Jitsu', coach: 'Prof. Ramírez', booked: 16, capacity: 20 },
	{ time: '12:30', name: 'Muay Thai', coach: 'Kru Andrea', booked: 13, capacity: 15 },
	{ time: '18:00', name: 'Boxeo', coach: 'Coach Luis', booked: 18, capacity: 18 },
	{ time: '19:30', name: 'Kids BJJ', coach: 'Prof. Ramírez', booked: 4, capacity: 12 },
];

const punchStats = [
	{ label: 'Reservas hoy', value: '51' },
	{ label: 'Asistencia', value: '92%' },
	{ label: 'Alumnos activos', value: '214' },
];

const MAX_TILT_DEG = 20;
const TILT_SCROLL_RANGE_PX = 500;

export const HeroSection = () => {
	const screenWrapRef = useRef<HTMLDivElement>(null);

	const sectionRef = useScrollAnimation({
		animations: [
			{
				selector: '.hero-fade',
				animation: {
					opacity: [0, 1],
					translateY: [32, 0],
					duration: 900,
					easing: 'easeOutQuart',
					staggerDelay: 110,
				},
			},
			{
				selector: '.hero-screen-wrap',
				animation: {
					opacity: [0, 1],
					translateY: [80, 0],
					duration: 1300,
					easing: 'easeOutQuart',
				},
			},
		],
		observer: {
			threshold: 0.2,
			rootMargin: '0px 0px -100px 0px',
		},
		onlyScrollDown: false,
	});

	// La pantalla de Punch arranca inclinada y se endereza a medida que el usuario hace scroll.
	useEffect(() => {
		const wrap = screenWrapRef.current;
		if (!wrap) return;

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			wrap.style.setProperty('--tilt', '0deg');
			return;
		}

		let frame = 0;
		const update = () => {
			frame = 0;
			const progress = Math.min(window.scrollY / TILT_SCROLL_RANGE_PX, 1);
			wrap.style.setProperty('--tilt', `${(MAX_TILT_DEG * (1 - progress)).toFixed(2)}deg`);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			if (frame) cancelAnimationFrame(frame);
		};
	}, []);

	return (
		<section className="hero" ref={sectionRef}>
			<div className="hero__glow" aria-hidden="true" />
			<FlowPulseBackground trackRef={sectionRef} />

			<div className="hero__content">
				<a href={PUNCH_URL} target="_blank" rel="noopener noreferrer" className="hero__pill hero-fade">
					<span className="hero__pill-tag">Nuevo</span>
					<span className="hero__pill-text">Punch Booking: reservas para dojos y gyms</span>
					<span className="hero__pill-arrow" aria-hidden="true">→</span>
				</a>

				<h1 className="hero__title hero-fade">
					Eliminamos los cuellos de botella que frenan tu empresa
				</h1>

				<p className="hero__subtitle hero-fade">
					Automatizamos los procesos repetitivos y construimos el software a la medida que tu operación
					necesita para trabajar más rápido y reducir costos operativos.
				</p>

				<ul className="hero__pains hero-fade" aria-label="Problemas que resolvemos">
					<li>Cuellos de botella</li>
					<li>Procesos repetitivos</li>
					<li>Costos operativos altos</li>
				</ul>

				<div className="hero__actions hero-fade">
					<a href={ROUTES.contacto} className="nival-cta nival-cta--primary hero__cta">
						Agenda una llamada <span aria-hidden="true">→</span>
					</a>
					<a href={ROUTES.casos} className="hero__link">
						Ver casos de éxito
					</a>
				</div>

				<div className="hero__clients hero-fade">
					<span className="hero__clients-label">Empresas que confían en nosotros</span>
					<ul className="hero__wordmarks">
						{caseStudies.map((caseItem) => (
							<li key={caseItem.id}>
								<a href={`${ROUTES.casos}#${caseItem.id}`} className={`hero__wordmark hero__wordmark--${caseItem.id}`}>
									{caseItem.client}
								</a>
							</li>
						))}
					</ul>
				</div>
			</div>

			<div className="hero-screen-wrap" ref={screenWrapRef}>
				<div className="hero-screen-wrap__glow" aria-hidden="true" />
				<a
					href={PUNCH_URL}
					target="_blank"
					rel="noopener noreferrer"
					className="hero-screen"
					aria-label="Abrir Punch Booking, nuestro producto estrella, en una pestaña nueva"
				>
					<div className="hero-screen__bar" aria-hidden="true">
						<span />
						<span />
						<span />
						<span className="hero-screen__url">app.punchbooking.com</span>
					</div>
					<div className="hero-screen__body" aria-hidden="true">
						<aside className="hero-screen__sidebar">
							<strong>Punch</strong>
							<span className="is-active">Clases</span>
							<span>Alumnos</span>
							<span>Pagos</span>
							<span>Reportes</span>
						</aside>
						<div className="hero-screen__main">
							<div className="hero-screen__head">
								<div>
									<strong>Clases de hoy</strong>
									<span>Jueves · 4 clases programadas</span>
								</div>
								<span className="hero-screen__btn">+ Nueva clase</span>
							</div>
							<div className="hero-screen__stats">
								{punchStats.map((stat) => (
									<div key={stat.label}>
										<span>{stat.label}</span>
										<strong>{stat.value}</strong>
									</div>
								))}
							</div>
							<div className="hero-screen__grid">
								{punchSchedule.map((item) => {
									const isFull = item.booked >= item.capacity;
									const fill = Math.round((item.booked / item.capacity) * 100);
									return (
										<div key={item.time} className={`hero-screen__card ${isFull ? 'is-full' : ''}`}>
											<span className="hero-screen__time">{item.time}</span>
											<strong>{item.name}</strong>
											<span>{item.coach}</span>
											<div className="hero-screen__meter">
												<span style={{ width: `${fill}%` }} />
											</div>
											<span className="hero-screen__spots">
												{isFull ? 'Lleno' : `${item.booked}/${item.capacity} reservas`}
											</span>
										</div>
									);
								})}
							</div>
						</div>
					</div>
				</a>
			</div>
		</section>
	);
};
