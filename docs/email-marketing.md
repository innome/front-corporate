# Email marketing de NIYVAL con Brevo

Este documento explica cómo está conectado el sitio con Brevo, qué hay que configurar en Brevo y en Vercel, y trae los borradores de todos los correos listos para pegar.

## 1. Cómo funciona

| Flujo | Dónde se captura | Lista en Brevo | Qué pasa |
|---|---|---|---|
| Guía gratuita | Bloque "Guía gratuita" en la home y en cada página de solución o capacidad | Leads web | Brevo envía un correo de confirmación (doble opt-in). Al confirmar, la persona entra a la lista y recibe la secuencia de bienvenida con la guía. |
| Newsletter | Campo "Ideas para reducir costos operativos" en el footer de todas las páginas | Leads web | Igual que la guía: confirmación y luego secuencia de bienvenida. |
| Seguimiento de contacto | Formulario de `/contacto` | Contacto web | El formulario te sigue llegando por correo (FormSubmit) y, en paralelo, el contacto entra a la lista y arranca la secuencia de seguimiento. |

El sitio nunca habla directo con Brevo desde el navegador. Envía los datos a la función de Vercel `api/subscribe.ts`, que es la única que conoce la clave de Brevo.

Cada contacto llega con estos atributos: `FIRSTNAME`, `EMPRESA` (solo desde contacto), `ORIGEN` ("Suscripción web" o "Formulario de contacto") y `PAGINA` (la URL desde la que se suscribió).

## 2. Configuración en Brevo (una sola vez)

1. **Crear la cuenta** en brevo.com con el correo de la empresa.
2. **Autenticar el dominio** niyval.com: *Configuración → Remitentes, dominios e IP dedicadas → Dominios → Agregar dominio*. Brevo te da registros DNS (Brevo code, DKIM y DMARC); agrégalos en el proveedor del DNS de niyval.com. Sin esto los correos caen en spam.
3. **Crear el remitente** `ninovalera@niyval.com` (o el que prefieran, siempre del dominio niyval.com).
4. **Crear los atributos de contacto** en *Contactos → Configuración → Atributos de contacto*, tipo texto: `EMPRESA`, `ORIGEN`, `PAGINA`. (`FIRSTNAME` ya existe.)
5. **Crear las listas** en *Contactos → Listas*:
   - `Leads web`
   - `Contacto web`
   Anota el ID numérico de cada una (aparece en la columna ID).
6. **Crear la plantilla de confirmación** (doble opt-in) en *Campañas → Plantillas → Nueva plantilla*, marcándola como plantilla de doble opt-in. Usa el texto de la sección 4.1. Anota su ID.
7. **Crear las automatizaciones** en *Automatizaciones*:
   - "Bienvenida leads web": disparador *El contacto se agrega a la lista* `Leads web` → correos de la sección 4.2.
   - "Seguimiento contacto web": disparador *El contacto se agrega a la lista* `Contacto web` → correos de la sección 4.3. Agrega como condición de salida que el contacto responda o que lo marques con el atributo/etiqueta "Llamada agendada".
8. **Crear la clave de API** en *Configuración → SMTP y API → Claves de API → Generar una nueva clave*. No la compartas por chat ni la subas al repositorio.

## 3. Configuración en Vercel

En el proyecto `front-corporate` → *Settings → Environment Variables*, para **Production** y **Preview**:

| Variable | Valor |
|---|---|
| `BREVO_API_KEY` | La clave de API de Brevo |
| `BREVO_LIST_LEADS_ID` | ID de la lista "Leads web" |
| `BREVO_LIST_CONTACT_ID` | ID de la lista "Contacto web" |
| `BREVO_DOI_TEMPLATE_ID` | ID de la plantilla de confirmación |
| `BREVO_DOI_REDIRECT_URL` | Opcional. Por defecto `https://www.niyval.com/suscripcion-confirmada` |

Después de guardar las variables, haz *Redeploy* del último despliegue para que la función las lea.

Mientras falten estas variables, el formulario de la guía muestra "No pudimos registrar tu correo" y el formulario de contacto sigue funcionando normal por FormSubmit.

## 4. Borradores de los correos

Tono: tú, directo, centrado en el problema del cliente. Remitente: "José de NIYVAL" o "Equipo NIYVAL". Firma sugerida al final de cada correo:

> José Niño
> NIYVAL · Software a la medida
> www.niyval.com

### 4.1 Confirmación de suscripción (doble opt-in)

**Asunto:** Confirma tu correo y te enviamos la guía
**Preencabezado:** Un clic y la tienes en tu bandeja.

> Hola,
>
> Para enviarte la guía **«10 señales de que tu operación tiene cuellos de botella»** necesitamos confirmar que este correo es tuyo.
>
> **[Confirmar mi correo]** ← botón con el enlace de confirmación de Brevo
>
> Si no pediste esta guía, ignora este correo y no te escribiremos más.

### 4.2 Secuencia "Bienvenida leads web"

**Correo 1 — inmediato**
**Asunto:** Tu guía: 10 señales de cuellos de botella
**Preencabezado:** Úsala como checklist esta semana.

> Hola {{ contact.FIRSTNAME | default: "" }},
>
> Aquí tienes la guía. Te toma 5 minutos: recorre las 10 señales y marca las que pasan en tu empresa.
>
> **[Descargar la guía]**
>
> Un consejo: si marcas 3 o más, empieza por la que más horas le quita a tu equipo cada semana. Ahí suele estar el ahorro más rápido.
>
> Si quieres, respóndeme este correo con la señal que más te duele y te digo cómo la resolveríamos.

**Correo 2 — día 3**
**Asunto:** Cómo TCL dejó de copiar datos a mano
**Preencabezado:** Un caso real de nómina e integración.

> Hola,
>
> Una de las señales más comunes de la guía es «datos que se copian a mano entre sistemas». Es exactamente lo que vivía TCL con su nómina y su facturación.
>
> Integramos SIIGO con ARK y construimos un traductor que carga la nómina de forma masiva en Citibank y otros bancos. El equipo dejó de hacer a mano tareas repetitivas que antes dependían de hojas de cálculo.
>
> **[Ver el caso completo]** → https://www.niyval.com/casos
>
> ¿Te pasa algo parecido? Respóndeme y lo revisamos.

**Correo 3 — día 7**
**Asunto:** Los 3 procesos que más ahorran al automatizarlos
**Preencabezado:** Y por qué casi siempre empiezan por aquí.

> Hola,
>
> Cuando una empresa nos pide reducir costos operativos, estos son los tres procesos donde casi siempre está el ahorro:
>
> 1. **Aprobaciones**: solicitudes que esperan días en el correo de una persona.
> 2. **Reportes**: información que alguien arma cada mes desde hojas de cálculo.
> 3. **Conciliaciones**: cruzar datos de dos sistemas que no se hablan.
>
> Automatizar uno de estos suele liberar varias horas por semana desde el primer mes.
>
> **[Así trabajamos]** → https://www.niyval.com/proceso

**Correo 4 — día 14**
**Asunto:** ¿Revisamos juntos tu cuello de botella?
**Preencabezado:** 30 minutos, sin compromiso.

> Hola,
>
> Ya tienes la guía y algunos ejemplos. Si detectaste un proceso que frena a tu equipo, te propongo algo simple: una llamada de 30 minutos en la que nos cuentas el problema y te decimos cómo lo resolveríamos y cuánto podrías ahorrar.
>
> **[Agendar llamada]** → https://www.niyval.com/contacto
>
> Si ahora no es el momento, no pasa nada: te seguiré enviando una vez al mes ideas para reducir costos operativos.

### 4.3 Secuencia "Seguimiento contacto web"

**Correo 1 — inmediato**
**Asunto:** Recibimos tu mensaje
**Preencabezado:** Te respondemos en menos de 24 horas hábiles.

> Hola {{ contact.FIRSTNAME | default: "" }},
>
> Gracias por escribirnos. Ya tenemos tu mensaje y te respondemos en menos de 24 horas hábiles.
>
> Si quieres adelantar, cuéntanos en una respuesta a este correo:
>
> - qué proceso te quita más tiempo hoy,
> - qué herramientas usa tu equipo,
> - y qué resultado esperas lograr.
>
> Con eso llegamos a la primera llamada con propuestas concretas.

**Correo 2 — día 2**
**Asunto:** Un caso parecido al tuyo
**Preencabezado:** Cómo otra empresa quitó su cuello de botella.

> Hola,
>
> Mientras hablamos, te comparto cómo ayudamos a otras empresas a integrar sistemas, automatizar procesos y reducir costos operativos.
>
> **[Ver casos de éxito]** → https://www.niyval.com/casos

**Correo 3 — día 5**
**Asunto:** Los 3 procesos que más ahorran al automatizarlos
**Preencabezado:** Para llegar a la llamada con ideas claras.

> Mismo contenido que el correo 3 de la bienvenida (sección 4.2), con este cierre:
>
> ¿Alguno de estos es el que nos comentaste? Lo vemos en la llamada.

**Correo 4 — día 10** (solo si no ha agendado ni respondido)
**Asunto:** ¿Seguimos con tu proyecto?
**Preencabezado:** Te dejo el enlace para agendar.

> Hola,
>
> Quería saber si sigues buscando resolver el proceso que nos comentaste. Si te sirve, agenda aquí una llamada de 30 minutos y lo revisamos juntos:
>
> **[Agendar llamada]** → https://www.niyval.com/contacto
>
> Si cambió la prioridad, respóndeme con un «ahora no» y no te escribo más sobre esto.

### 4.4 Newsletter mensual (plantilla)

**Asunto:** (variable) p. ej. «El proceso que le costaba 20 horas al mes a un distribuidor»
**Estructura:**

1. **Un caso o aprendizaje** (3–4 líneas): el problema, qué hicimos, el resultado.
2. **Un consejo práctico** que el lector pueda aplicar sin nosotros.
3. **Novedad breve** (opcional): un producto como Punch Booking, un nuevo caso.
4. **Llamado a la acción** único: «¿Tienes un proceso así? Agenda una llamada».

Se envía como campaña a la lista `Leads web` (y a una lista de clientes actuales, si la importan).

## 5. Contenido de la guía (borrador)

**Título:** 10 señales de que tu operación tiene cuellos de botella
**Subtítulo:** Un checklist de 5 minutos para detectar dónde se te van el tiempo y el dinero, y qué automatizar primero.

Marca las que pasan en tu empresa:

1. **Aprobaciones que esperan días** a que una sola persona las revise.
2. **Datos que se copian a mano** entre dos o más sistemas.
3. **Reportes que se arman cada mes desde cero** en hojas de cálculo.
4. **Procesos que se detienen cuando alguien sale de vacaciones.**
5. **Errores que se repiten** en facturas, pedidos o inventario.
6. **Clientes que preguntan el estado** de algo que tu equipo tiene que ir a buscar.
7. **Más de una versión del mismo dato** y nadie sabe cuál es la correcta.
8. **Licencias de software que nadie usa del todo** pero se siguen pagando.
9. **Tu equipo crece solo para absorber trabajo manual**, no para hacer crecer el negocio.
10. **Las decisiones se toman con datos del mes pasado** porque los de hoy no están listos.

**Cómo leer el resultado:**
- **0–2 señales:** tu operación está sana; revisa cada trimestre.
- **3–5 señales:** hay ahorro claro; empieza por la que más horas consume.
- **6 o más:** tus procesos están frenando el crecimiento; vale la pena un diagnóstico.

**Cierre:** «¿Quieres que revisemos tus señales juntos? Agenda una llamada de 30 minutos en www.niyval.com/contacto».

Se puede maquetar en Canva o Google Docs, exportar a PDF y subir a Brevo (*Archivos*) para enlazarlo en el correo 1 de la bienvenida.
