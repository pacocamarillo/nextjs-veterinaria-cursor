# Research: Consola operativa VetLab

## 1. Next.js 16: ISR clásico vs Cache Components

**Decision**: Next.js **16+ App Router** con el **modelo de cache clásico** (`cacheComponents` **desactivado**) para el núcleo R04–R15.

**Rationale**: El lab exige evidencia legible en `next build` (`○` / `ƒ` / ISR) y APIs de segmento (`export const revalidate = 3600`, `dynamic`, `revalidateTag` / `revalidatePath`). En Next 16, `cacheComponents: true` **rompe** esos exports (`revalidate`, `dynamic`, `fetchCache` fallan el build) y reemplaza ISR por `'use cache'` + `cacheLife` + `cacheTag`. Mantener el modelo clásico alinea la rúbrica del lab con APIs que aún funcionan en 16 sin el flag.

**Alternatives considered**:

- **Cache Components global**: más “Next 16 nativo” y PPR por defecto, pero invalidaría R04 tal como está escrito (`export const revalidate`) y cambiaría los símbolos de build. Rechazado para el núcleo.
- **Next 15 / canary solo por PPR**: contradice la constitución (Next 16+) y el pedido de documentar versión exacta sobre 16.

## 2. R16 Partial Prerendering en Next 16

**Decision**: `/reservar` implementa el **comportamiento observable de PPR** (shell estático inmediato + hueco dinámico de disponibilidad en `<Suspense>`). **No** se activa `experimental.ppr` (eliminado en Next 16) ni `cacheComponents` global. `CACHING.md` documenta el equivalente oficial: Cache Components = PPR.

**Rationale**: `experimental.ppr` y `export const experimental_ppr` se removieron. Activar Cache Components para una sola ruta no es posible (flag de `next.config`). El principio I se cumple mapeando R16 a este equivalente documentado; el núcleo ISR no se sacrifica.

**Alternatives considered**:

- Habilitar `cacheComponents` y migrar R04 a `'use cache'` + `cacheLife({ revalidate: 3600 })` + `cacheTag('vets')`. Mejor semántica 16, peor fidelidad a la rúbrica R04/R05. Queda como extensión documentada, no como default.
- Canary aislado: innecesario si el UX de shell+hueco se logra con Suspense en 16 estable.

## 3. Driver MongoDB

**Decision**: Driver oficial `mongodb` (no Mongoose). Conexión singleton en `src/lib/db.ts` como el andamiaje del lab (`global._mongoClientPromise` en development).

**Rationale**: El lab provee ese snippet; menos magia de schemas, tipos de dominio en `src/lib/models`, y `server-only` se aplica limpio. Volumen de barrio no justifica ODM.

**Alternatives considered**: Mongoose (permitido por el lab). Más boilerplate de schemas duplicando el modelo TS. Rechazado por consistencia con el scaffolding.

## 4. Client data fetching (R10)

**Decision**: **TanStack Query** (`@tanstack/react-query`) para slots en `/agenda`.

**Rationale**: El hint del lab usa `useQuery(['slots', vetId, date])`, `placeholderData` y `staleTime`. Invalidación post-R11 es `queryClient.invalidateQueries({ queryKey: ['slots'] })`.

**Alternatives considered**: SWR (también permitido). API equivalente; se elige uno y se mantiene.

## 5. Invalidación on-demand (R05)

**Decision**: Fetches del directorio **taggeados** `vets`. Tras persistir vet/servicio: `revalidateTag('vets')` **y** `revalidatePath('/veterinarios')`. Si TypeScript de Next 16 exige segundo argumento en `revalidateTag`, usar `revalidateTag('vets', 'max')` además de `revalidatePath` para que la **próxima** carga no espere la ventana de 3600s.

**Rationale**: R05 pide cambio visible ya. `revalidatePath` invalida Full Route Cache del directorio; el tag cubre Data Cache. Server Action de edición (no solo Route Handler) para alinear con mutaciones del dominio.

**Alternatives considered**: Solo `/api/revalidate` GET con secret. Útil como bonus/webhook; la mutación admin MUST revalidar en el mismo request que el write.

## 6. Dynamic dashboard (R06) y búsqueda (R07)

**Decision**:

- `/dashboard`: leer `searchParams` async (`date`, `estado`) → la ruta queda `ƒ Dynamic`. Queries Mongo **sin** cache (`no-store` / sin `'use cache'`). `revalidatePath('/dashboard')` tras R11/R12.
- `/duenos`: `<form method="GET">` + `searchParams.q` / `page`. Regex de Mongo **escapado**. Página de 10. Debounce solo si hay input client; el default es form GET (progressive enhancement).

**Rationale**: `searchParams` es la forma más honesta de forzar SSR y URL compartible, alineada a FR-002 y FR-013.

## 7. Streaming (R08)

**Decision**: `page.tsx` renderiza header (dueño) y envuelve **dos** async Server Components (`PetsSection`, `AppointmentsSection`) cada uno en `<Suspense>` con skeleton propio. `loading.tsx` para navegación inicial. Simular latencia (`await delay`) **solo en esas secciones** si las queries son demasiado rápidas para ver streaming. `generateMetadata` con nombre del dueño (R18).

**Rationale**: Await en `page` bloquea todo el HTML. El streaming vive en los boundaries. Metadata dinámica es aceptable (la ruta ya es dinámica por `[id]`).

## 8. Agenda CSR + Route Handler (R09/R10/R14)

**Decision**: `/agenda/page.tsx` Server Component host que pasa catálogo mínimo por props; calendario `'use client'`. `GET /api/disponibilidad?vetId=&date=` con `dynamic = 'force-dynamic'` o `cache: 'no-store'`. Grilla de slots **30 minutos** dentro de `horarios` del vet (hora local America/Montevideo). `disponible` es false si el intervalo se solapa con una cita activa. Al agendar, R11 revalida con `service.duracionMin`.

**Rationale**: El GET del lab no recibe `serviceId`; la grilla es de navegación. La verdad de solape es la Server Action.

## 9. Server Actions (R11–R13)

**Decision**: `src/actions/citas.ts` y `src/actions/duenos.ts` con `'use server'`. Forms con `useActionState` + `useFormStatus`. R12: `useOptimistic` para estado. R13: crear owner → pet → `redirect('/duenos/[id]')` **fuera** de `try/catch` que trague el throw. Chequeo de solape **justo antes** del insert (misma acción). Índice `{ vetId: 1, fechaHora: 1 }`.

**Rationale**: Lab prohíbe Route Handler para el alta de cita. `redirect()` lanza; capturarlo rompe el flujo.

## 10. Estilos y tema

**Decision**: Tokens del lab en `src/app/globals.css` (se pueden extender, no reducir). Un module por componente, clases camelCase, `clsx`. Toggle de tema: atributo `data-theme` en `<html>`, persistido en `localStorage` + script mínimo anti-FOUC en root layout. Inline `style` solo para posición de eventos en calendario.

**Rationale**: Principio II. Persistencia local es UX; no requiere backend.

## 11. Testing y evidencia

**Decision**: Puerta de calidad = `next build` + `next start` (cache ISR no se evalúa en `dev`) + escenarios de `quickstart.md`. No se impone TDD ni suite E2E en el MVP. README incluye versión exacta de Next y recorte del output de build.

**Rationale**: La constitución pide evidencia de símbolos de ruta, no cobertura unitaria. El lab evalúa estrategias, no tests.

**Alternatives considered**: Playwright para streaming/ISR. Útil después; no bloquea el plan.

## 12. Auth

**Decision**: Stub de staff (“Recepción”) en layout. Sin login.

**Rationale**: FR-022 y constitución: auth no es objetivo.
