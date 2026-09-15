# VetLab

Consola operativa interna (staff) para dueños, mascotas y citas. Lab de estrategias de renderizado Next.js.

**Next.js: 16.3.5** (App Router, TypeScript strict, `cacheComponents` off).

## Requisitos

- Node.js 20+
- MongoDB 7 (local o Atlas)

```bash
docker run -d --name vetlab-mongo -p 27017:27017 mongo:7
```

## Setup

```bash
cp .env.example .env.local
# editar MONGODB_URI si hace falta
npm install
npm run seed
npm run dev
```

Producción / evidencia de cache (no usar solo `dev`):

```bash
npm run build
npm start
```

## Scripts

| Script | Uso |
| ------ | --- |
| `npm run dev` | desarrollo |
| `npm run seed` | carga ≥4 services, 3 vets, 6+ owners, 8+ pets, 20+ citas (varias **hoy**) |
| `npm run build` | `next build` — revisar símbolos `○` / `ƒ` / ISR |
| `npm start` | servir el build |
| `npm run lint` | ESLint |

## Rutas

- `/dashboard` — SSR dinámico, citas del día
- `/agenda` — CSR + TanStack Query → `/api/disponibilidad`
- `/reservar` — alta de turno (Server Action)
- `/duenos` — búsqueda SSR por `searchParams`
- `/duenos/[id]` — streaming + Suspense
- `/veterinarios` — ISR 3600s
- `/servicios` — catálogo

Estilos: solo CSS Modules + tokens en `src/app/globals.css`. Sin Tailwind.

Ver `CACHING.md` y `specs/001-vetlab-agenda/quickstart.md`.

## Output de `next build` (16.3.5)

```
Route (app)                    Revalidate  Expire
┌ ○ /
├ ○ /_not-found
├ ƒ /agenda
├ ƒ /agenda/(.)cita/[id]
├ ƒ /api/disponibilidad
├ ƒ /api/revalidate
├ ƒ /cita/[id]
├ ƒ /dashboard
├ ƒ /duenos
├ ƒ /duenos/[id]
├ ○ /duenos/nuevo
├ ○ /reservar
├ ƒ /servicios
├ ƒ /servicios/[id]/editar
├ ○ /veterinarios                      1h      1y
└ ƒ /veterinarios/[id]/editar

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

`/veterinarios` ISR 1h. `/dashboard`, `/duenos`, `/agenda` dinámicos. `/reservar` shell estático.
