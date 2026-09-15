---
description: "Task list for VetLab operational console"
---

# Tasks: Consola operativa VetLab

**Input**: Design documents from `/specs/001-vetlab-agenda/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: No incluidos (la spec no pide TDD ni suite E2E; la puerta es `next build` + [quickstart.md](./quickstart.md))

**Organization**: Tasks grouped by user story. Lab MVP = US1–US6. Bonus = US7–US8.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (US1–US8)
- Exact file paths in every task

## Path Conventions

- App Router under `src/` (see plan.md)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Scaffold Next.js 16 App Router without Tailwind and with lab tokens

- [x] T001 Create Next.js 16 App Router TypeScript project in repo root with `src/` directory; set `cacheComponents` **off** (omit the flag) in `next.config.ts` so classic ISR segment config remains valid
- [x] T002 Add runtime dependencies `mongodb`, `server-only`, `@tanstack/react-query`, `clsx` in `package.json`; remove Tailwind/PostCSS utility stack if `create-next-app` added it
- [x] T003 [P] Configure ESLint + Prettier (`eslint.config.mjs` or equivalent, `.prettierrc`) and npm scripts `lint` / `format` in `package.json`; TypeScript `strict: true` and no `any` in `tsconfig.json`
- [x] T004 [P] Write `.env.example` with `MONGODB_URI="mongodb://localhost:27017"` and optional `REVALIDATE_SECRET`
- [x] T005 Replace `src/app/globals.css` with the lab token set (must include `--color-primary-50` through `--color-primary-700`, `--color-accent-500`, semantic colors, neutrals, spacing `--space-1`–`--space-10`, radii, typography, shadows, `--container-max`, `--z-modal`/`--z-toast`, motion) plus `[data-theme="dark"]` surface tokens and the provided reset/`body` base only
- [x] T006 [P] Write initial `README.md` with Node 20+, Mongo/Docker, `npm install`, `npm run seed`, `npm run dev`, `npm run build && npm start`, and a placeholder for the exact Next.js version

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Domain types, Mongo singleton, seed, shell UI. **No user story work until this phase is complete.**

- [x] T007 Implement Mongo singleton with `import "server-only"` in `src/lib/db.ts` using `global._mongoClientPromise` in development, `getDb()` returning database name `vetlab`
- [x] T008 [P] Define shared types in `src/lib/models/shared.ts`: `Id` / `IdString`; `Especie` = `perro` | `gato` | `ave` | `roedor` | `reptil` | `otro`; `EstadoCita` = `pendiente` | `confirmada` | `completada` | `cancelada`; `DiaSemana` = `lun`…`dom`; `FranjaHoraria` `{ desde, hasta }` as local `HH:mm`; `Horarios` = `Partial<Record<DiaSemana, FranjaHoraria[]>>`
- [x] T009 [P] Define `Owner` in `src/lib/models/owner.ts`: `nombre`/`apellido`/`email`/`telefono` required; `email` unique lowercase; `direccion` optional; `createdAt` server-only
- [x] T010 [P] Define `Pet` in `src/lib/models/pet.ts`: `ownerId` required; `nombre` required; `especie` enum; `raza`/`fechaNacimiento`/`notas` optional; `pesoKg` optional and `> 0` if present
- [x] T011 [P] Define `Vet` in `src/lib/models/vet.ts`: `nombre`/`especialidad` required; `bio`/`fotoUrl` optional; `horarios` required (`desde < hasta` per franja)
- [x] T012 [P] Define `Service` in `src/lib/models/service.ts`: `slug` unique; `nombre`/`descripcion` required; `duracionMin` integer `> 0`; `precio` `≥ 0`; `activo` default `true`
- [x] T013 [P] Define `Appointment`, `Slot` `{ inicio, fin, disponible }`, `AppointmentView`, and `NewAppointmentInput` in `src/lib/models/appointment.ts`; active appointment occupies `[fechaHora, fechaHora + service.duracionMin)`; active = `estado !== "cancelada"`
- [x] T014 Ensure indexes on startup or seed in `src/lib/indexes.ts`: `owners.email` unique; text on `owners.nombre`, `apellido`, `email`, `telefono`; `pets { ownerId: 1 }`; `services.slug` unique; `appointments { vetId: 1, fechaHora: 1 }`, `{ fechaHora: 1 }`, `{ ownerId: 1 }`
- [x] T015 Implement `scripts/seed.ts` and `npm run seed`: ≥4 services with slug, ≥3 vets with `horarios`, ≥6 owners, ≥8 pets, ≥20 appointments across dates including several **today** in America/Montevideo
- [x] T016 Create root layout with stub staff label “Recepción”, import `globals.css`, wrap children in `src/app/layout.tsx`
- [x] T017 Redirect `/` to `/dashboard` in `src/app/page.tsx` (FR-030)
- [x] T018 [P] Shared primitives using only `var(--token)`: `src/components/AppShell.tsx` + `AppShell.module.css`, `src/components/Button.tsx` + `Button.module.css`, `src/components/Card.tsx` + `Card.module.css` (camelCase classes)
- [x] T019 Create `src/lib/data/` barrel with `import "server-only"` on every module; export collection helpers; wrap repeated reads with React `cache()` where a single render can hit the same query

**Checkpoint**: `npm run seed` succeeds; app boots; `/` redirects. User stories can start.

---

## Phase 3: User Story 1 - Operar las citas del día (Priority: P1) 🎯 MVP slice

**Goal**: Tablero SSR de citas de una fecha (hoy por defecto), filtros, contadores, cambio de estado con UI optimista y rollback.

**Independent Test**: Con seed, abrir `/dashboard`, filtrar `?date=` / estado, confirmar/cancelar una cita; UI inmediata; recargar coincide con Mongo. `next build` marca `/dashboard` como `ƒ Dynamic`.

### Implementation for User Story 1

- [x] T020 [US1] Implement `getAppointmentsByDate` and status counters (no-store) returning `AppointmentView` in `src/lib/data/appointments.ts`
- [x] T021 [US1] Implement dynamic dashboard in `src/app/dashboard/page.tsx`: await `searchParams` `date` (`YYYY-MM-DD`, default today America/Montevideo) and `estado`; do not cache appointments
- [x] T022 [P] [US1] Add `src/app/dashboard/loading.tsx`
- [x] T023 [P] [US1] Build `src/components/AppointmentCard.tsx` + `AppointmentCard.module.css` showing owner, pet, vet, service, time, estado
- [x] T024 [US1] Implement `updateAppointmentEstado` in `src/actions/citas.ts`: only `pendiente` → `confirmada` → `completada`, or `cancelada` from `pendiente`/`confirmada`; `revalidatePath('/dashboard')`
- [x] T025 [US1] Add optimistic status controls with `useOptimistic` + `useActionState` in `src/components/AppointmentStatusControls.tsx` + module; rollback on `{ ok: false }`
- [x] T026 [US1] Add date/estado GET filter form on `src/app/dashboard/page.tsx` so the URL is shareable

**Checkpoint**: US1 operable solo con seed (sin alta de turnos todavía).

---

## Phase 4: User Story 2 - Agendar un turno sin superposiciones (Priority: P1)

**Goal**: Formulario + Server Action que valida slot en server; Route Handler de disponibilidad fresco; rechazo de solapes.

**Independent Test**: Alta en hueco libre → aparece en dashboard; mismo tramo → error, sin segundo documento; `GET /api/disponibilidad` marca ocupado.

### Implementation for User Story 2

- [x] T027 [P] [US2] Implement list helpers `getOwners`, `getPetsByOwnerId` in `src/lib/data/owners.ts` and `src/lib/data/pets.ts` (`ownerId` required on every pet)
- [x] T028 [P] [US2] Implement `getVets` and `getActiveServices` (`activo` default true; inactive not offered) in `src/lib/data/vets.ts` and `src/lib/data/services.ts`
- [x] T029 [US2] Implement `getAvailability(vetId, date)` in `src/lib/data/availability.ts`: 30-minute grid inside vet `horarios` for that `DiaSemana`; `disponible: false` if slot overlaps an active appointment; empty array (not error) if no franjas that day
- [x] T030 [US2] Implement `GET` in `src/app/api/disponibilidad/route.ts` per `contracts/disponibilidad.md` (`vetId` hex 24, `date` `YYYY-MM-DD`); `dynamic = 'force-dynamic'` or `Cache-Control: no-store`; 400/404/500 JSON `{ error }`
- [x] T031 [US2] Implement `createAppointment` in `src/actions/citas.ts` per `contracts/server-actions.md`: validate `pet.ownerId === ownerId`, service `activo`, `fechaHora` inside a vet franja, no overlap on `[inicio, inicio+duracionMin)` checked immediately before insert; default `estado` `pendiente`; reject past slots; `revalidatePath('/dashboard')`; return fieldErrors on failure
- [x] T032 [US2] Build `src/components/AppointmentForm.tsx` + `AppointmentForm.module.css` with `useActionState` / `useFormStatus` (owner, pet, vet, service, fecha/hora, motivo optional)
- [x] T033 [US2] Add page `src/app/reservar/page.tsx` hosting the form (SSR selects); wire pet dropdown to selected owner

**Checkpoint**: Se puede agendar y ver el turno en US1; solape rechazado.

---

## Phase 5: User Story 3 - Registrar dueño y primera mascota (Priority: P1)

**Goal**: Un flujo crea owner + primera pet y redirige al perfil.

**Independent Test**: Email nuevo → perfil con ambos; email duplicado → rechazo sin pet huérfana; campos vacíos → errores, cero inserts.

### Implementation for User Story 3

- [x] T034 [US3] Implement `registerOwnerWithPet` in `src/actions/duenos.ts`: trim; email lowercase unique; validate owner (`nombre`, `apellido`, `email`, `telefono` required, `direccion` optional) **and** pet (`nombre`, `especie` enum required) **before** any insert; insert owner (`createdAt` server) then pet with that `ownerId`; on pet failure compensate by deleting owner; `redirect('/duenos/' + id)` **outside** a swallowing `try/catch`
- [x] T035 [P] [US3] Build `src/components/OwnerPetForm.tsx` + `OwnerPetForm.module.css` with `useActionState`
- [x] T036 [US3] Add `src/app/duenos/nuevo/page.tsx` and a nav link to it in `src/components/AppShell.tsx`

**Checkpoint**: Alta de paciente nuevo funciona (perfil mínimo puede ser placeholder hasta US4).

---

## Phase 6: User Story 4 - Buscar dueños y abrir su perfil (Priority: P2)

**Goal**: Búsqueda SSR por URL; perfil con streaming (header primero; mascotas e historial independientes); metadata dinámica.

**Independent Test**: `/duenos?q=&page=` reproducible al pegar URL; cabecera antes que secciones lentas; título con el nombre del dueño.

### Implementation for User Story 4

- [x] T037 [US4] Implement `searchOwners` in `src/lib/data/owners.ts`: escape regex; search `nombre`/`apellido`/`email`/`telefono`; empty `q` = paginated recent (`createdAt` desc); page size 10
- [x] T038 [US4] Implement `src/app/duenos/page.tsx` as SSR reading `searchParams.q` and `page` (URL is source of truth); GET form; no client-only search state
- [x] T039 [US4] Implement `getOwnerById` (React `cache()`), `getPetsByOwnerId`, `getAppointmentsByOwnerId` in `src/lib/data/owners.ts` / `pets.ts` / `appointments.ts`
- [x] T040 [US4] Implement `src/app/duenos/[id]/page.tsx`: owner header in the page (fast); `PetsSection` and `AppointmentsSection` as **separate async Server Components** each wrapped in `<Suspense>` with own skeleton; optional `delay` only inside those children so streaming is visible; do **not** await both queries in `page`
- [x] T041 [P] [US4] Add `src/app/duenos/[id]/loading.tsx` and `src/components/Skeleton.tsx` + `Skeleton.module.css`
- [x] T042 [US4] Add `generateMetadata` in `src/app/duenos/[id]/page.tsx` using the owner’s real name (not a generic title)

**Checkpoint**: US3 redirect lands on a complete streaming profile.

---

## Phase 7: User Story 5 - Consultar el directorio de veterinarios (Priority: P2)

**Goal**: `/veterinarios` ISR time-based (`revalidate = 3600`) tagged `vets`.

**Independent Test**: `next build` does **not** mark the route `ƒ` by accident; with `next start`, two loads inside the window without edits share the prepared copy. On-demand invalidation completes in US7.

### Implementation for User Story 5

- [x] T043 [US5] Cache `getVetsForDirectory` with tag `vets` (segment `fetch` tags or `unstable_cache`) in `src/lib/data/vets.ts`; do not call dynamic functions that would disable ISR
- [x] T044 [US5] Implement `src/app/veterinarios/page.tsx` with `export const revalidate = 3600` and a grid of photo, nombre, especialidad, bio corta
- [x] T045 [P] [US5] Build `src/components/VetCard.tsx` + `VetCard.module.css` (tokens only)

**Checkpoint**: Directorio cacheado; edición on-demand llega en US7.

---

## Phase 8: User Story 6 - Recorrer la agenda interactiva (Priority: P2)

**Goal**: Calendario CSR día/semana; slots via TanStack Query; click hueco dispara alta (US2 form).

**Independent Test**: Cambiar vista/fecha/filtro sin recargar página; loading/error de slots; volver a un día visto no refetch innecesario; slot libre abre el form.

### Implementation for User Story 6

- [x] T046 [US6] Add client `QueryClientProvider` in `src/components/QueryProvider.tsx` and wrap the agenda tree from `src/app/agenda/page.tsx` or `src/app/layout.tsx` without importing `src/lib/data` in any `'use client'` file
- [x] T047 [US6] Implement `src/components/AgendaCalendar.tsx` + `AgendaCalendar.module.css`: day/week views, date navigation, filters by vet and `estado`; UI state in `useState`/`useReducer`; inline `style` **only** for event position
- [x] T048 [US6] Fetch slots with `useQuery(['slots', vetId, date], …)` against `/api/disponibilidad`, `staleTime`, `placeholderData`, loading and error UI in `src/components/AgendaSlots.tsx` + module
- [x] T049 [US6] Implement host `src/app/agenda/page.tsx` as Server Component passing vet list as props; after `createAppointment` success invalidate `['slots']` from the client
- [x] T050 [US6] Selecting a free slot opens `AppointmentForm` prefilled with vet/date/time (same component as US2)

**Checkpoint**: Lab núcleo R04–R15 cubierto salvo invalidación on-demand (US7).

---

## Phase 9: User Story 7 - Mantener veterinarios y servicios (Priority: P3)

**Goal**: Editar catálogo e invalidar ISR de inmediato (`revalidateTag` + `revalidatePath`).

**Independent Test**: Editar vet → siguiente carga de `/veterinarios` muestra el cambio sin esperar 3600s; cambiar `duracionMin` afecta ocupación al agendar.

### Implementation for User Story 7

- [x] T051 [US7] Implement `updateVet` and `updateService` in `src/actions/catalogo.ts`; after write call `revalidateTag('vets')` (add `'max'` if Next 16 types require the profile) **and** `revalidatePath('/veterinarios')`
- [x] T052 [US7] Add edit form `src/app/veterinarios/[id]/editar/page.tsx` + `src/components/VetEditForm.tsx` + module (nombre, especialidad, bio, fotoUrl, horarios)
- [x] T053 [P] [US7] Add `src/app/servicios/page.tsx` list and `src/app/servicios/[id]/editar/page.tsx` + `src/components/ServiceEditForm.tsx` + module (`duracionMin` integer `> 0`, `precio` `≥ 0`, `activo`)
- [x] T054 [US7] Implement `POST` `src/app/api/revalidate/route.ts` per `contracts/revalidate.md` (optional `REVALIDATE_SECRET`)

**Checkpoint**: R05 cumplido; directorio ya no espera la ventana tras un write.

---

## Phase 10: User Story 8 - Tema, shell de reservar, modal, mapa de cache (Priority: P3)

**Goal**: Theme por tokens; `/reservar` shell+hueco; intercepting modal de cita; `CACHING.md`.

**Independent Test**: Toggle oscuro en toda la app; marco de `/reservar` antes que slots; click cita en agenda → modal; refresh → `/cita/[id]`; experimento ISR vs dashboard fresco documentado.

### Implementation for User Story 8

- [x] T055 [US8] Implement `src/components/ThemeToggle.tsx` + module: set `data-theme` on `<html>`; persist `localStorage`; anti-FOUC script in `src/app/layout.tsx`; **zero** color/spacing changes in `*.module.css`
- [x] T056 [US8] Refactor `src/app/reservar/page.tsx` so clinic identity/headings are the immediate shell and availability (or form slot picker) streams inside `<Suspense>` (Next 16 PPR-equivalent; do **not** enable `cacheComponents`)
- [x] T057 [US8] Add parallel + intercepting routes: `src/app/agenda/layout.tsx` with `@modal` slot; `src/app/agenda/@modal/default.tsx`; `src/app/agenda/@modal/(.)cita/[id]/page.tsx` modal; `src/app/cita/[id]/page.tsx` full page; close via `router.back()`
- [x] T058 [US8] Write `CACHING.md` mapping each route to Request Memoization, Data Cache, Full Route Cache, Router Cache, invalidation, plus one reproducible ISR vs `no-store` experiment (FR-027)

**Checkpoint**: Bonus track H + R-B cubiertos.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Entregables del lab y consistencia visual

- [x] T059 Wire all routes in `src/components/AppShell.tsx` (`/dashboard`, `/agenda`, `/duenos`, `/duenos/nuevo`, `/veterinarios`, `/reservar`, `/servicios`)
- [x] T060 Audit every `*.module.css` under `src/components/` and `src/app/`: no hardcoded colors/spacing; only `var(--token)`; `globals.css` remains reset + tokens + base
- [x] T061 Confirm no Client Component imports `src/lib/db.ts` or `src/lib/data/*` (build must fail via `server-only` if it happens)
- [x] T062 [P] Finish `README.md` with exact `next` version (`npm ls next`), seed instructions, and paste of `next build` route symbols (`○` / `ƒ` / ISR)
- [x] T063 Run [quickstart.md](./quickstart.md) scenarios 1–6 on `npm run build && npm start` (ISR/dashboard evidence not valid in `dev` alone)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup — **BLOCKS all user stories**
- **US1–US8**: Depend on Foundational; then priority order P1 → P2 → P3 (or parallel if staffed)
- **Polish**: After intended stories (mínimo US1–US6 para el lab)

### User Story Dependencies

- **US1 (P1)**: After Phase 2 — uses seed appointments only
- **US2 (P1)**: After Phase 2 — `revalidatePath('/dashboard')` integrates with US1; independently testable via Mongo + form
- **US3 (P1)**: After Phase 2 — redirect target polished in US4
- **US4 (P2)**: After Phase 2 — best after US3 for real new owners; seed owners suffice
- **US5 (P2)**: After Phase 2 — independent; on-demand invalidation in US7
- **US6 (P2)**: Needs US2 Route Handler (`/api/disponibilidad`) and `AppointmentForm`
- **US7 (P3)**: Needs US5 tagged ISR
- **US8 (P3)**: Modal needs US6 agenda; shell refines US2 `/reservar`; theme is independent

### Within Each User Story

- Data helpers before pages
- Server Actions before forms that call them
- No test tasks (not requested)

### Parallel Opportunities

- T003, T004, T006 after T001/T002
- T008–T013 (models) in parallel
- T018 with T016/T017
- T022/T023 with T020
- T027/T028 in parallel
- T035 with T034
- T041 with T039
- T045 with T043
- T053 with T052
- T062 with T060/T061

---

## Parallel Example: User Story 1

```bash
# After T020 (data) exists:
Task: "Add src/app/dashboard/loading.tsx"
Task: "Build src/components/AppointmentCard.tsx + AppointmentCard.module.css"
```

## Parallel Example: User Story 2

```bash
Task: "getOwners / getPetsByOwnerId in src/lib/data/owners.ts and pets.ts"
Task: "getVets / getActiveServices in src/lib/data/vets.ts and services.ts"
```

## Parallel Example: Foundational models

```bash
Task: "src/lib/models/shared.ts"
Task: "src/lib/models/owner.ts"
Task: "src/lib/models/pet.ts"
Task: "src/lib/models/vet.ts"
Task: "src/lib/models/service.ts"
Task: "src/lib/models/appointment.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 Setup
2. Phase 2 Foundational
3. Phase 3 US1
4. **STOP**: validate dashboard + optimistic status on seed data

### Incremental Delivery (lab)

1. Setup + Foundational
2. US1 tablero → demo operación del día
3. US2 agendar → demo anti-solape
4. US3 alta dueño
5. US4 búsqueda/perfil streaming
6. US5 ISR directorio
7. US6 agenda CSR → **lab núcleo R04–R15 salvo R05**
8. US7 on-demand revalidate (R05)
9. US8 bonus
10. Polish: `next build` evidence + README

### Parallel Team Strategy

1. Together: Phase 1–2
2. Then: A = US1, B = US2 data/API, C = US3/US4
3. US6 waits on US2 handler; US7 waits on US5; US8 waits on US6 for the modal

---

## Notes

- [P] = different files, no incomplete-task dependency
- Estrategia de renderizado de cada ruta es no negociable (constitución I)
- CSS Modules + tokens only (constitución II)
- Commit after each task or logical group if git is initialized
- Stop at checkpoints to validate the story independently
