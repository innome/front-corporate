import '@styles/solutions/solution-visual.scss';

export type SolutionVisualVariant = 'software' | 'tercerizacion' | 'automatizacion';

interface SolutionVisualProps {
	variant: SolutionVisualVariant;
}

/** Panel de ejemplo para software a la medida: un tablero de operación con métricas. */
const SoftwareVisual = () => (
	<>
		<div className="solution-visual__head">
			<span>Panel de operación</span>
			<span className="solution-visual__live">En vivo</span>
		</div>
		<div className="solution-visual__stats">
			<div>
				<strong>1.284</strong>
				<span>Pedidos hoy</span>
			</div>
			<div>
				<strong>−38%</strong>
				<span>Tiempo de gestión</span>
			</div>
		</div>
		<div className="solution-visual__bars" aria-hidden="true">
			{[42, 58, 50, 72, 64, 86, 78].map((height, index) => (
				<span key={index} style={{ height: `${height}%` }} />
			))}
		</div>
	</>
);

/** Panel de ejemplo para tercerización: el sprint del equipo dedicado. */
const OutsourcingVisual = () => (
	<>
		<div className="solution-visual__head">
			<span>Sprint 14 · Equipo dedicado</span>
			<span className="solution-visual__live">Semana 2</span>
		</div>
		<ul className="solution-visual__tasks">
			{[
				{ title: 'Integración con ERP', who: 'AL', state: 'Hecho', done: true },
				{ title: 'Módulo de facturación', who: 'MR', state: 'En curso', done: false },
				{ title: 'Reportes para gerencia', who: 'JP', state: 'En curso', done: false },
			].map((task) => (
				<li key={task.title}>
					<span className="solution-visual__avatar">{task.who}</span>
					<span className="solution-visual__task-title">{task.title}</span>
					<span className={`solution-visual__state ${task.done ? 'is-done' : ''}`}>{task.state}</span>
				</li>
			))}
		</ul>
		<div className="solution-visual__progress" aria-hidden="true">
			<span style={{ width: '64%' }} />
		</div>
	</>
);

/** Panel de ejemplo para automatización: un flujo de pasos automáticos. */
const AutomationVisual = () => (
	<>
		<div className="solution-visual__head">
			<span>Flujo · Facturas entrantes</span>
			<span className="solution-visual__live">Activo</span>
		</div>
		<ol className="solution-visual__flow">
			{[
				{ step: 'Llega factura por correo', meta: 'Disparador' },
				{ step: 'IA extrae datos y valida', meta: '2 s' },
				{ step: 'Se registra en contabilidad', meta: 'Automático' },
				{ step: 'Aviso al equipo de finanzas', meta: 'Listo' },
			].map((item) => (
				<li key={item.step}>
					<span className="solution-visual__node" aria-hidden="true" />
					<span className="solution-visual__task-title">{item.step}</span>
					<span className="solution-visual__meta">{item.meta}</span>
				</li>
			))}
		</ol>
	</>
);

export const SolutionVisual = ({ variant }: SolutionVisualProps) => (
	<div className="solution-visual" aria-hidden="true">
		<div className="solution-visual__bar">
			<span />
			<span />
			<span />
		</div>
		<div className="solution-visual__body">
			{variant === 'software' && <SoftwareVisual />}
			{variant === 'tercerizacion' && <OutsourcingVisual />}
			{variant === 'automatizacion' && <AutomationVisual />}
		</div>
	</div>
);
