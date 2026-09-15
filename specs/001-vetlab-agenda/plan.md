# Implementation Plan: Consola operativa VetLab

**Branch**: `001-vetlab-agenda` | **Date**: 2026-09-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-vetlab-agenda/spec.md`

## Summary

Consola interna para que el staff de una clínica de barrio coordine dueños, mascotas y turnos sin solapes, con **una estrategia de renderizado obligatoria por pantalla**. Núcleo: Next.js 16 App Router, TypeScript strict, MongoDB (driver oficial), CSS Modules + tokens, data layer `server-only`. ISR con `revalidate = 3600` + tags en `/veterinarios`; SSR dinámico en `/dashboard` y `/duenos`; streaming + Suspense en `/duenos/[id]`; CSR + TanStack Query en `/agenda`; Server Actions para citas y altas; Route Handler fresco para disponibilidad. Bonus: tema por tokens, shell de `/reservar`, parallel/intercepting modal, `CACHING.md`.

## Technical Context

**Language/Version**: TypeScript 5.x strict (sin `any`) sobre Node.js 20+; Next.js 16.x App Router (versión exacta se documenta en README al scaffold)

**Primary Dependencies**: Next.js 16, React 19, `mongodb`, `@tanstack/react-query`, `server-only`, `clsx`, ESLint + Prettier. Estilos: CSS Modules únicamente (sin Tailwind ni CSS-in-JS)

**Storage**: MongoDB 7 (Docker local o Atlas), DB `vetlab`, colecciones `owners` | `pets` | `vets` | `services` | `appointments`

**Testing**: Evidencia de `next build` / `next start` + escenarios de [quickstart.md](./quickstart.md). Sin suite E2E obligatoria en el MVP

**Target Platform**: Web desktop-first (consola de mostrador); deploy Vercel como entregable de lab

**Project Type**: Web application (App Router, un solo paquete `src/`)

**Performance Goals**: Clínica de barrio (decenas de citas/día). Tablero siempre fresco; directorio servido desde copia ≤1 h; streaming de perfil con cabecera inmediata; alta de turno < 3 min (SC-001)

**Constraints**: Estrategia de renderizado no negociable por ruta; CSS Modules + tokens; Mongo nunca en el client bundle; `cacheComponents` **OFF** en el núcleo para preservar ISR clásico; TZ America/Montevideo; sin auth real ni pagos

**Scale/Scope**: ~8 rutas de UI + 2 Route Handlers + 4 grupos de Server Actions; 5 colecciones; MVP = US1–US6 (R04–R15); bonus = US7–US8 (R16–R19, R-B)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Estado | Cómo se cumple en este plan |
| --------- | ------ | --------------------------- |
| I. Estrategia de renderizado no negociable | PASS | Tabla ruta → estrategia abajo; R16 mapeado al equivalente Next 16 (ver research) |
| II. CSS Modules y tokens | PASS | `globals.css` del lab; un `*.module.css` por componente; tema solo `[data-theme]` |
| III. Frontera server-only | PASS | `src/lib/db.ts` + `src/lib/data/*` con `import 'server-only'`; agenda consume `/api/disponibilidad` |
| IV. Dominio estrictamente tipado | PASS | `src/lib/models` como fuente de verdad; `Id` vs `IdString` |
| V. Evidencia de frescura | PASS | `next build` por ruta; `CACHING.md` en bonus; `revalidate`/`no-store` explícitos |

Post-Phase 1: sin violaciones. La adaptación PPR (flag eliminado en Next 16) está justificada en [research.md](./research.md) §2 y **no** relaja el principio I: la estrategia queda fijada aquí.

## Project Structure

### Documentation (this feature)

```text
specs/001-vetlab-agenda/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── disponibilidad.md
│   ├── revalidate.md
│   └── server-actions.md
└── tasks.md             # Phase 2 (/speckit-tasks) — no creado aquí
```

### Source Code (repository root)

```text
src/
  app/
    layout.tsx
    globals.css                 # tokens (constitución II)
    page.tsx                    # redirect → /dashboard
    veterinarios/
      page.tsx                  # R04 ISR
      [id]/editar/page.tsx      # R05 / US7
    dashboard/
      page.tsx                  # R06 SSR
      loading.tsx
    duenos/
      page.tsx                  # R07 SSR searchParams
      nuevo/page.tsx            # R13 form
      [id]/
        page.tsx                # R08 streaming + R18 metadata
        loading.tsx
    agenda/
      layout.tsx                # slot @modal (R17)
      page.tsx                  # R09 host
      @modal/
        default.tsx
        (.)cita/[id]/page.tsx
    cita/
      [id]/page.tsx             # R17 full page
    reservar/
      page.tsx                  # R16 shell + hueco
    api/
      disponibilidad/route.ts   # R14
      revalidate/route.ts       # R05
  components/                   # cada uno + *.module.css
  lib/
    db.ts
    data/                       # R15 cache() + server-only
    models/
  actions/
    citas.ts
    duenos.ts
    catalogo.ts
scripts/
  seed.ts
CACHING.md                      # R19 (bonus)
README.md
.env.example
```

**Structure Decision**: Un solo árbol `src/` App Router, copiado del andamiaje del lab. Sin split frontend/backend: las mutaciones son Server Actions y un Route Handler de disponibilidad.

## Complexity Tracking

> Sin violaciones de constitución. La única complejidad extra es **documentada**, no un gate failure:

| Item | Why Needed | Simpler Alternative Rejected Because |
| ---- | ---------- | ------------------------------------- |
| `/reservar` como Suspense shell en vez de `experimental.ppr` | Next 16 eliminó el flag; `cacheComponents` global rompería R04 | Activar Cache Components invalidaría `export const revalidate` del directorio |

## Route → estrategia (núcleo)

| Ruta / pieza | Estrategia obligatoria | Lab | Spec |
| ------------ | ---------------------- | --- | ---- |
| `/` | `redirect('/dashboard')` | — | FR-030 |
| `/veterinarios` | ISR `export const revalidate = 3600` + `tags: ['vets']` | R04 | FR-015 |
| Editar vet/servicio + `/api/revalidate` | `revalidateTag('vets')` + `revalidatePath('/veterinarios')` | R05 | FR-016 |
| `/dashboard` | Dynamic SSR (`searchParams` / `force-dynamic`); Mongo no-store | R06 | FR-001, FR-002 |
| `/duenos` | SSR + `searchParams` (`q`, `page`) | R07 | FR-013 |
| `/duenos/[id]` | Streaming: header sync + 2 async SC en Suspense; `loading.tsx`; `generateMetadata` | R08, R18 | FR-014, FR-026 |
| `/agenda` | Client calendar (`'use client'`); estado UI local | R09 | FR-017 |
| Slots en agenda | TanStack Query → Route Handler | R10, R14 | FR-018, FR-008 |
| Alta cita | Server Action + validación + revalidate dashboard | R11 | FR-004–FR-009 |
| Estado cita | Server Action + `useOptimistic` | R12 | FR-003 |
| Dueño + pet | Server Action + `redirect` | R13 | FR-010–FR-012 |
| `GET /api/disponibilidad` | Route Handler `no-store` | R14 | FR-008 |
| `src/lib/data/*` | singleton Mongo + `server-only` + `cache()` | R15 | — |

## Route → estrategia (bonus)

| Pieza | Estrategia | Lab | Spec |
| ----- | ---------- | --- | ---- |
| `/reservar` | Shell inmediato + hueco dinámico Suspense (PPR-equivalente Next 16) | R16 | FR-024 |
| `@modal` + `(.)cita/[id]` / `/cita/[id]` | Parallel + Intercepting Routes | R17 | FR-025 |
| `CACHING.md` | Mapa de 4 capas + experimento ISR vs fresco | R19 | FR-027 |
| Theme toggle | `[data-theme]` + tokens | R-B | FR-023 |

## Phase 0 / Phase 1 outputs

- Research: [research.md](./research.md) — 0 NEEDS CLARIFICATION abiertos
- Modelo: [data-model.md](./data-model.md)
- Contratos: [contracts/disponibilidad.md](./contracts/disponibilidad.md), [contracts/revalidate.md](./contracts/revalidate.md), [contracts/server-actions.md](./contracts/server-actions.md)
- Validación: [quickstart.md](./quickstart.md)

Siguiente comando: `/speckit-tasks` para descomponer este plan en `tasks.md`.
