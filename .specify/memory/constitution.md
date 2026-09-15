<!--
Sync Impact Report
- Version change: (none / template) → 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] → I. Estrategia de renderizado no negociable
  - [PRINCIPLE_2_NAME] → II. Estilos solo con CSS Modules y tokens
  - [PRINCIPLE_3_NAME] → III. Frontera server-only de datos
  - [PRINCIPLE_4_NAME] → IV. Dominio estrictamente tipado
  - [PRINCIPLE_5_NAME] → V. Evidencia de frescura y cache
- Added sections:
  - Stack y restricciones del lab
  - Flujo Spec-Driven y puertas de calidad
  - Governance (procedimiento, versionado, cumplimiento)
- Removed sections: none (placeholders replaced)
- Follow-up TODOs: none
-->

# VetLab Constitution

## Core Principles

### I. Estrategia de renderizado no negociable

Cada pantalla, mutación o endpoint del lab MUST usar la estrategia de
renderizado o de datos que fije el plan para ese ítem (ISR, Dynamic/SSR,
Streaming + Suspense, CSR, Server Actions, Route Handlers, y bonus PPR /
Parallel-Intercepting). Resolver el mismo comportamiento con otra estrategia
MUST contar como incumplimiento, aunque el resultado funcional sea correcto.

Rationale: el objetivo del lab es un mapa mental de *cuándo* y *cómo* se
comporta cada capa; la rúbrica evalúa la estrategia, no solo la UI.

### II. Estilos solo con CSS Modules y tokens

Toda regla de presentación MUST vivir en `*.module.css` co-ubicado con su
componente. MUST NOT usarse Tailwind/UnoCSS, CSS-in-JS, `style={{}}` salvo
valores calculados en runtime (p. ej. posición de un evento), ni librerías de
componentes con estilos propios.

MUST existir un único `globals.css` de reset mínimo, design tokens como
custom properties en `:root`, y base de `html`/`body`. Los CSS Modules MUST
consumir color, espacio, radio, tipo y sombra vía `var(--token)`. Un valor
hardcodeado (`#12a594`, `16px` de spacing, etc.) en un module MUST contar
como violación. El tema oscuro MUST conmutarse solo con `[data-theme="dark"]`
redefiniendo tokens, sin tocar módulos.

Rationale: la restricción de estilos es parte de la rúbrica; romperla
desaprueba el entregable aunque el rendering esté perfecto.

### III. Frontera server-only de datos

El acceso a MongoDB MUST ocurrir solo en el servidor. La capa `lib/data`
(o equivalente) MUST declararse con `import 'server-only'` y MUST NOT
importarse desde Client Components. MUST usarse una única instancia de
cliente Mongo (patrón singleton compatible con HMR en desarrollo). Las
consultas repetidas en un mismo render MUST memoizarse con `cache()` de
React cuando aplique.

Credenciales, driver y URI MUST permanecer fuera del bundle del browser.
Un import que filtre la capa de datos al cliente MUST fallar el build.

Rationale: el lab enseña el límite Server/Client; filtrar el driver es un
fallo de seguridad y de arquitectura, no un detalle menor.

### IV. Dominio estrictamente tipado

TypeScript MUST ejecutarse en modo `strict`. MUST NOT usarse `any`; si el
tipo es desconocido, MUST usarse `unknown` y narrowing. Los ids MUST
distinguirse entre forma de persistencia y forma serializada al cliente
(`Id` vs `IdString` o alias equivalentes). Las formas de entidades del
dominio (Owner, Pet, Vet, Service, Appointment y derivados Slot /
AppointmentView / NewAppointmentInput) MUST ser la fuente de verdad
compartida entre persistencia, acciones y UI.

Rationale: mezclar ObjectId con string o relajar tipos oculta bugs en el
cruce Server→Client y en las mutaciones.

### V. Evidencia de frescura y cache

Cada ruta MUST poder justificarse con evidencia observable: símbolo de
`next build` (`○` estático, `ƒ` dinámico, ISR), comportamiento de
revalidación, o frontera de streaming. El código MUST dejar explícita la
política de cache o no-store del fetch/segmento/handler; no se admite
“queda dinámico por accidente”.

El track avanzado MUST documentar, por ruta, qué capas de cache actúan
(Request Memoization, Data Cache, Full Route Cache, Router Cache) y al
menos un caso reproducible de dato preparado vs dato vivo.

Rationale: sin evidencia, no hay forma de evaluar que la estrategia
obligatoria quedó aplicada de verdad (sobre todo `next dev` miente sobre
cache).

## Stack y restricciones del lab

- Runtime de UI: Next.js 16+ App Router. La versión exacta MUST documentarse
  en el README (bonus PPR puede exigir canary aislado, sin romper el resto).
- Persistencia: MongoDB (Atlas o local). Driver oficial `mongodb` o Mongoose;
  MUST elegirse uno y ser consistente.
- Data fetching en cliente (agenda/disponibilidad): TanStack Query o SWR,
  según el requerimiento concreto, no fetch suelto sin cache/error/loading.
- Mutaciones de dominio (citas, dueños): Server Actions, no Route Handlers
  llamados desde el cliente para el mismo caso.
- Calidad de repo: ESLint + Prettier, `README.md` de setup, `.env.example`,
  script de seed (`npm run seed`) con los volúmenes mínimos del lab.
- Identidad: el lab MUST NOT exigir auth real; stub de staff interno es
  suficiente. Login es bonus, no objetivo.
- Pagos, portal de dueños, notificaciones, no-shows y reprogramación MUST
  permanecer fuera de alcance salvo extensión explícita de la spec.

## Flujo Spec-Driven y puertas de calidad

El trabajo MUST seguir el orden Spec Kit: constitución → spec → (clarify)
→ plan → tasks → implement. El plan MUST mapear cada historia/FR a una
ruta y a una estrategia de renderizado. Las tasks MUST ser verificables
contra los criterios de aceptación del lab (R04–R15 núcleo; R16–R19 y R-B
bonus).

Antes de dar una ruta por cerrada, MUST cumplirse:

1. La estrategia obligatoria es la que corre, no una alternativa “más fácil”.
2. Los estilos cumplen el principio II (tokens, sin frameworks).
3. Ningún Client Component importa la capa de datos.
4. `next build` (y `next start` cuando el cache importe) confirma el
   símbolo esperado de la ruta.
5. El seed permite demostrar el flujo sin carga manual de datos.

Complexity extra (PPR canary, intercepting routes, theming) MUST quedar
aislada para no romper el build del núcleo.

## Governance

Esta constitución prevalece sobre atajos de implementación, preferencias
de librería y “soluciones equivalentes”. Un plan, una task o un PR que
viole un principio MUST rechazarse o enmendar la constitución primero.

Enmiendas: documentar el cambio (principio afectado, motivo, impacto en
specs/planes abiertos), subir versión según semver, y actualizar
`Last Amended`. No se implementa en contra de un principio “mientras tanto”.

Versionado:

- MAJOR: se elimina o redefine un principio de forma incompatible
  (p. ej. permitir Tailwind, o volver negociable una estrategia).
- MINOR: se agrega un principio o se amplía una puerta de calidad.
- PATCH: aclaraciones de redacción sin cambiar el deber.

Cumplimiento: toda revisión (humana o agente) MUST comprobar los cinco
principios y las restricciones de stack. La evidencia de build y el
checklist de autoevaluación del lab son la prueba, no la intención.

**Version**: 1.0.0 | **Ratified**: 2026-09-14 | **Last Amended**: 2026-09-14
