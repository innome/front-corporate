export const companyMission =
	'Crear tecnología que simplifique procesos, impulse el crecimiento y genere valor sostenible para empresas de cualquier tamaño.';

export const companyVision =
	'Ser referentes en innovación tecnológica, creando soluciones que transformen organizaciones y generen un impacto sostenible.';

export interface ProductItem {
	id: string;
	name: string;
	tagline: string;
	description: string;
	audience: string;
	href?: string;
	isFeatured?: boolean;
}

export interface CaseStudyItem {
	id: string;
	/** Descripción anónima: no publicar nombres de clientes, sus sistemas ni sus bancos. */
	client: string;
	region: string;
	industry: string;
	title: string;
	description: string;
	highlights: string[];
}

export const products: ProductItem[] = [
	{
		id: 'punch-booking',
		name: 'Punch Booking',
		tagline: 'Reserva clases sin fricción',
		description:
			'Nuestro producto estrella para dojos, gyms de artes marciales y cualquier negocio que viva de agendar clases. Tus alumnos reservan en segundos; tú controlas cupos, horarios y pagos desde un solo lugar.',
		audience: 'Dojos, artes marciales, studios y centros de entrenamiento',
		href: 'https://punchbooking.com/',
		isFeatured: true,
	},
	{
		id: 'toth-admin',
		name: 'Toth Admin',
		tagline: 'Inventario y pedidos en una sola plataforma',
		description:
			'Plataforma instalable para llevar inventario al día y pedir directamente a tus proveedores. Menos planillas, menos llamadas y más control sobre lo que entra y sale de tu operación.',
		audience: 'Retail, distribución y operaciones con múltiples proveedores',
	},
	{
		id: 'fang',
		name: 'Fang',
		tagline: 'Agenda inteligente para profesionales',
		description:
			'Gestión de citas pensada para clínicas, consultorios y cualquier servicio que se agenda con un profesional. Organiza disponibilidad, recordatorios y la experiencia del paciente o cliente.',
		audience: 'Salud, bienestar y servicios profesionales con agenda',
	},
	{
		id: 'turpial',
		name: 'Turpial',
		tagline: 'Proveedores bajo control',
		description:
			'Solución desplegada para la gestión de proveedores de una cadena de retail farmacéutico. Centraliza datos, seguimiento y decisiones cuando manejas relaciones comerciales a gran escala.',
		audience: 'Retail farmacéutico y cadenas con red de proveedores',
	},
];

export const caseStudies: CaseStudyItem[] = [
	{
		id: 'tecnologia',
		client: 'Multinacional de tecnología',
		region: 'Latinoamérica',
		industry: 'Tecnología',
		title: 'Integración financiera y automatización de nómina',
		description:
			'Una empresa multinacional nos eligió como aliado para conectar sus sistemas de facturación y acelerar procesos que antes dependían del trabajo manual.',
		highlights: [
			'Integración del sistema contable con sus otras herramientas',
			'Traductor de nómina para cargas masivas a los bancos',
			'Macros a medida que simplificaron tareas repetitivas del equipo',
		],
	},
	{
		id: 'retail',
		client: 'Empresa de retail',
		region: 'Europa',
		industry: 'Retail',
		title: 'APIs, e-commerce e IT tercerizado',
		description:
			'Una empresa de retail confió en nosotros para diseñar y conectar el ecosistema digital de su operación retail: integraciones, contenido automatizado y un equipo de NIYVAL embebido en su día a día.',
		highlights: [
			'Integración y desarrollo de APIs para plataformas de retail',
			'Contenido para e-commerce generado con procesos automatizados e IA',
			'Tercerización de tareas diarias de IT con nuestro equipo dedicado',
		],
	},
	{
		id: 'consultoria',
		client: 'Grupo de consultoría',
		region: 'Latinoamérica',
		industry: 'Consultoría',
		title: 'Plataforma de datos para decisiones de negocio',
		description:
			'Un grupo de consultoría necesitaba ordenar información masiva de proveedores para decidir con datos, no con intuición. Construimos una plataforma a medida que convirtió el caos en criterio.',
		highlights: [
			'Gestión centralizada de datos de proveedores a gran escala',
			'Tableros y flujos orientados a decisiones comerciales',
			'Arquitectura pensada para crecer con el volumen de la operación',
		],
	},
	{
		id: 'distribucion',
		client: 'Proveedor de insumos',
		region: 'Europa',
		industry: 'Distribución',
		title: 'Portal B2B para clientes y pedidos de insumos',
		description:
			'Un proveedor de insumos necesitaba que sus clientes pidieran insumos sin fricción. Creamos una plataforma donde cada tienda gestiona pedidos de forma clara, rápida y trazable.',
		highlights: [
			'Portal para que cada cliente administre su relación comercial',
			'Solicitud de insumos centralizada por tienda o punto de venta',
			'Operación más eficiente para el proveedor y sus clientes',
		],
	},
];
