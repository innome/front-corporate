# Email marketing de NIYVAL con Brevo

Este documento explica cómo está conectado el sitio con Brevo, qué hay que configurar en Brevo y en Vercel, y trae los borradores de todos los correos listos para pegar.

## 1. Cómo funciona

| Flujo | Dónde se captura | Lista en Brevo | Qué pasa |
|---|---|---|---|
| Guía gratuita | Bloque "Guía gratuita" en la home y en cada página de solución o capacidad | Leads web | Brevo envía un correo de confirmación (doble opt-in). Al confirmar, la persona entra a la lista y recibe la secuencia de bienvenida con la guía. |
| Newsletter | Campo "Ideas para reducir costos operativos" en el footer de todas las páginas | Leads web | Igual que la guía: confirmación y luego secuencia de bienvenida. |
| Seguimiento de contacto | Formulario de `/contacto` | Contacto web | El mensaje llega a `ninovalera@niyval.com` por Brevo (`api/contact.ts`). Después, el contacto entra a la lista y arranca la secuencia de seguimiento. |
| Consultoría personalizada | Formulario de `/personalize`, enlazado desde los correos de presentación | Ninguna | Las respuestas llegan a `ninovalera@niyval.com` por Brevo y la persona pasa a elegir día y hora. No se agrega a ninguna lista porque no ha pedido recibir campañas. |

El sitio nunca habla directo con Brevo desde el navegador. Envía los datos a dos funciones de Vercel, `api/subscribe.ts` (listas) y `api/contact.ts` (mensajes de los formularios), las únicas que conocen la clave de Brevo.

Cada contacto llega con estos atributos: `FIRSTNAME`, `EMPRESA` (solo desde contacto), `ORIGEN` ("Suscripción web" o "Formulario de contacto") y `PAGINA` (la URL desde la que se suscribió).

## 2. Configuración en Brevo

Estado al 16/12/2026: todo configurado, automatizaciones incluidas.

1. **Cuenta**: "Niño & Valera SAS", con el usuario `info@niyval.com`. Falta verificar el teléfono antes de enviar la primera campaña (aviso en el inicio de Brevo).
2. **Dominio niyval.com autenticado** (*Configuración → Remitentes, dominio, IP → Dominios*, método manual). Registros en el DNS de GoDaddy:

   | Tipo | Nombre | Valor |
   |---|---|---|
   | TXT | `@` | `brevo-code:…` (código de verificación de Brevo) |
   | CNAME | `brevo1._domainkey` | `b1.niyval-com.dkim.brevo.com` |
   | CNAME | `brevo2._domainkey` | `b2.niyval-com.dkim.brevo.com` |
   | TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com` |

   Solo puede existir un registro `_dmarc`: si cambias la política, edita ese registro en vez de crear otro. El MX y el SPF de Google Workspace no se tocaron.
3. **Remitente**: `info@niyval.com` (verificado). Las respuestas también llegan a `info@niyval.com`.
4. **Atributos de contacto** (tipo texto): `FIRSTNAME`, `EMPRESA`, `ORIGEN`, `PAGINA`. La cuenta está en español y su atributo de nombre por defecto es `NOMBRE`; se creó `FIRSTNAME` aparte porque es el que usan la función y los correos.
5. **Listas** (carpeta "Tu primera carpeta"):
   - `Leads web`: ID **3**
   - `Contacto web`: ID **4**
6. **Plantilla de confirmación** "Confirmación doble opt-in (guía)": ID **1**, activa, etiqueta `optin`, HTML con el botón enlazado a `{{ doubleoptin }}` y el texto de la sección 4.1.
7. **Plantillas de correo** (*Marketing → Plantillas*), todas activas, remitente "José de NIYVAL" `<info@niyval.com>` y respuestas a `info@niyval.com`:

   | ID | Nombre | Sección |
   |---|---|---|
   | 2 | Bienvenida 1 · Guía (inmediato) | 4.2, correo 1 |
   | 3 | Bienvenida 2 · Caso nómina (día 3) | 4.2, correo 2 |
   | 4 | Bienvenida 3 · 3 procesos (día 7) | 4.2, correo 3 |
   | 5 | Bienvenida 4 · Llamada (día 14) | 4.2, correo 4 |
   | 6 | Contacto 1 · Recibimos tu mensaje (inmediato) | 4.3, correo 1 |
   | 7 | Contacto 2 · Casos (día 2) | 4.3, correo 2 |
   | 8 | Contacto 3 · 3 procesos (día 5) | 4.3, correo 3 |
   | 9 | Contacto 4 · Seguimos (día 10) | 4.3, correo 4 |

   Las automatizaciones enlazan estas plantillas (no copias): si editas una plantilla, el cambio aplica en la automatización.
8. **Automatizaciones** (*Automatizaciones → Escenarios*), ambas activas y sin reingreso:
   - "Bienvenida leads web" (#1): disparador *Contacto añadido a una lista* `Leads web` → plantilla 2 → esperar 3 días → 3 → esperar 4 días → 4 → esperar 7 días → 5.
   - "Seguimiento contacto web" (#2): disparador *Contacto añadido a una lista* `Contacto web` → plantilla 6 → esperar 2 días → 7 → esperar 3 días → 8 → esperar 5 días → 9.

   Solo entran los contactos agregados a la lista después de activar la automatización.

   Pendiente: el seguimiento no tiene condición de salida, así que el correo 4 sale aunque el contacto ya haya respondido o agendado (Brevo no ve las respuestas que llegan a la bandeja). Opción: crear una lista "Llamada agendada" y, en *Configuración → Condiciones de salida* de la automatización #2, sacar al contacto cuando entre a esa lista; luego mover ahí a quien agende.
9. **Clave de API** creada en *Configuración → SMTP y API → Claves de API*. Vive solo en Vercel como variable Secret; no la compartas por chat ni la subas al repositorio. Si se filtra, bórrala en Brevo y genera otra.
10. **IP autorizadas desactivado para claves API** (*Configuración → Seguridad → IP autorizadas*). Vercel llama desde IP que cambian, y con el bloqueo activo Brevo responde `401 unauthorised IP address`. La contrapartida es que la clave funciona desde cualquier IP, por eso hay que cuidarla.

## 3. Configuración en Vercel

En el proyecto `front-corporate` → *Settings → Environment Variables*, entorno **Production**:

| Variable | Valor |
|---|---|
| `BREVO_API_KEY` | La clave de API de Brevo (tipo Secret) |
| `BREVO_LIST_LEADS_ID` | `3` |
| `BREVO_LIST_CONTACT_ID` | `4` |
| `BREVO_DOI_TEMPLATE_ID` | `1` |
| `BREVO_DOI_REDIRECT_URL` | Opcional, sin definir. Por defecto `https://www.niyval.com/suscripcion-confirmada` |
| `CONTACT_TO_EMAIL` | Opcional, sin definir. Buzón que recibe los formularios. Por defecto `ninovalera@niyval.com` |
| `CONTACT_FROM_EMAIL` | Opcional, sin definir. Remitente verificado en Brevo. Por defecto `info@niyval.com` |

Si cambias una variable, haz *Redeploy* del último despliegue para que la función la lea. Para probar en despliegues Preview, agrega las mismas variables también a Preview.

Si falla la suscripción, el formulario muestra "No pudimos registrar tu correo" y el motivo exacto queda en *Logs* de Vercel con el prefijo `[subscribe]`. Los formularios de `/contacto` y `/personalize` envían con `api/contact.ts`, que usa la misma `BREVO_API_KEY`. Si Brevo falla, la persona ve un aviso, conserva lo que escribió y puede escribir directo al correo; el motivo queda en *Logs* con el prefijo `[contact]`. Estos envíos cuentan en el límite diario de correos del plan de Brevo.

## 4. Borradores de los correos

Los casos se cuentan sin nombrar al cliente, sus sistemas ni sus bancos.

Tono: tú, directo, centrado en el problema del cliente. Remitente: `info@niyval.com`, con nombre "José de NIYVAL" (la plantilla de confirmación usa "NIYVAL"). Firma sugerida al final de cada correo:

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
> Las 10 señales y la puntuación de la sección 5 van dentro del propio correo (no hay PDF todavía).
>
> Un consejo: si marcas 3 o más, empieza por la que más horas le quita a tu equipo cada semana. Ahí suele estar el ahorro más rápido.
>
> Si quieres, respóndeme este correo con la señal que más te duele y te digo cómo la resolveríamos.

**Correo 2 — día 3**
**Asunto:** Cómo una empresa colombiana dejó de copiar datos a mano
**Preencabezado:** Un caso real de nómina e integración.

> Hola,
>
> Una de las señales más comunes de la guía es «datos que se copian a mano entre sistemas». Es exactamente lo que vivía una empresa colombiana con su nómina y su facturación.
>
> Integramos su sistema contable con sus otras herramientas y construimos un traductor que carga la nómina de forma masiva en los bancos. El equipo dejó de hacer a mano tareas repetitivas que antes dependían de hojas de cálculo.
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
