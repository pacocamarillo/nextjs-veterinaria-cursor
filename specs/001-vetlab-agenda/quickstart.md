# Quickstart: VetLab

Guía de validación end-to-end del núcleo (US1–US6) y del bonus (US7–US8). Detalle de entidades: [data-model.md](./data-model.md). Contratos: [contracts/](./contracts/).

## Prerequisites

- Node.js 20+
- MongoDB local (Docker) o Atlas
- Variables: copiar `.env.example` → `.env.local` con `MONGODB_URI`

```bash
docker run -d --name vetlab-mongo -p 27017:27017 mongo:7
```

## Setup

```bash
npm install
npm run seed
npm run dev
```

Build de evidencia (cache ISR **no** se juzga en `dev`):

```bash
npm run build
npm start
```

El README MUST citar la versión exacta de Next (`npm ls next`) y pegar el recorte de rutas de `next build`.

## Escenarios de validación

### 1. Tablero del día (US1 / R06 / R12)

1. Abrir `/` → redirige a `/dashboard`.
2. Ver citas de **hoy** (seed) y contadores por estado.
3. Cambiar `?date=` a otro día con citas → listado distinto, sin recarga de cache viejo.
4. Confirmar una pendiente: la UI cambia al instante.
5. (Opcional) forzar error de red/acción y comprobar rollback.

**Esperado en build**: `/dashboard` → `ƒ Dynamic`.

### 2. Agendar sin solape (US2 / R11 / R14)

1. En `/agenda` o formulario de alta, elegir vet + día con huecos.
2. Crear cita en slot libre → aparece en `/dashboard?date=…`.
3. Repetir el mismo tramo → error de solape, sin segundo documento.
4. `GET /api/disponibilidad?vetId=&date=` marca el slot ocupado.

### 3. Dueño + mascota (US3 / R13)

1. Abrir alta de dueño.
2. Email nuevo + primera mascota → redirect a `/duenos/[id]` con ambos datos.
3. Reintentar el mismo email → rechazo, sin pet huérfana.

### 4. Búsqueda y perfil (US4 / R07 / R08 / R18)

1. `/duenos?q=…&page=1` lista resultados; pegar la URL en otra pestaña = misma vista.
2. Abrir un perfil: cabecera **antes** que mascotas e historial; las dos secciones independientes (skeletons).
3. Título del documento incluye el nombre del dueño.

### 5. Directorio ISR (US5 / R04 / R05)

1. Con `next start`, abrir `/veterinarios` dos veces dentro de 1 h sin editar → misma copia.
2. Editar un vet (admin) → la **siguiente** visita muestra el cambio (no espera 3600s).
3. Alternativa: `POST /api/revalidate` y recargar.

**Esperado en build**: `/veterinarios` estático/ISR (no `ƒ` por accidente).

### 6. Agenda CSR (US6 / R09 / R10)

1. Cambiar día/vista/filtro **sin** recargar la página.
2. Loading/error de slots al cambiar vet/día.
3. Volver a un día ya visto: transición suave (cache de Query).
4. Click en cita: modal sobre la agenda (bonus R17); recarga `/cita/[id]` = página completa.

### 7. Bonus

- Tema claro/oscuro: toda la UI cambia sin colores sueltos en modules.
- `/reservar`: marco inmediato, disponibilidad después.
- `CACHING.md`: un caso ISR vs un caso `no-store`.

## Seed check

Tras `npm run seed`: ≥4 services, ≥3 vets, ≥6 owners, ≥8 pets, ≥20 appointments, varias **hoy**.
