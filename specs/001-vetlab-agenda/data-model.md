# Data Model: Consola operativa VetLab

Zona horaria de presentación: **America/Montevideo**. Persistencia de fechas: **UTC** (`Date` de BSON). Al cruzar al cliente, `ObjectId` → `string` (`Id` vs `IdString`).

## Entities

### Owner (`owners`)

| Campo | Tipo | Reglas |
| ----- | ---- | ------ |
| `_id` | ObjectId | PK |
| `nombre` | string | obligatorio, trim, no vacío |
| `apellido` | string | obligatorio, trim, no vacío |
| `email` | string | obligatorio, único, normalizado lowercase |
| `telefono` | string | obligatorio |
| `direccion` | string? | opcional |
| `createdAt` | Date | lo setea el server; el cliente nunca lo envía |

**Índices**: único `email`; texto sobre `nombre`, `apellido`, `email`, `telefono` (búsqueda R07).

### Pet (`pets`)

| Campo | Tipo | Reglas |
| ----- | ---- | ------ |
| `_id` | ObjectId | PK |
| `ownerId` | ObjectId | obligatorio → Owner |
| `nombre` | string | obligatorio |
| `especie` | enum | `perro` \| `gato` \| `ave` \| `roedor` \| `reptil` \| `otro` |
| `raza` | string? | |
| `fechaNacimiento` | Date? | |
| `pesoKg` | number? | > 0 si presente |
| `notas` | string? | |

**Índices**: `{ ownerId: 1 }`.

### Vet (`vets`)

| Campo | Tipo | Reglas |
| ----- | ---- | ------ |
| `_id` | ObjectId | PK |
| `nombre` | string | obligatorio |
| `especialidad` | string | obligatorio |
| `bio` | string? | |
| `fotoUrl` | string? | URL o path estático de seed |
| `horarios` | Horarios | `Partial<Record<DiaSemana, FranjaHoraria[]>>`; días `lun`…`dom`; franjas `{ desde, hasta }` en `HH:mm` local, `desde < hasta` |

Cambia rara vez → ISR + tag `vets`.

### Service (`services`)

| Campo | Tipo | Reglas |
| ----- | ---- | ------ |
| `_id` | ObjectId | PK |
| `slug` | string | único, identificador legible |
| `nombre` | string | obligatorio |
| `descripcion` | string | obligatorio |
| `duracionMin` | number | entero > 0; base de ocupación de agenda |
| `precio` | number | ≥ 0, informativo |
| `activo` | boolean | default `true`; inactivos no se ofrecen al agendar |

**Índices**: único `slug`.

### Appointment (`appointments`)

| Campo | Tipo | Reglas |
| ----- | ---- | ------ |
| `_id` | ObjectId | PK |
| `ownerId` | ObjectId | → Owner |
| `petId` | ObjectId | → Pet; MUST pertenecer a `ownerId` |
| `vetId` | ObjectId | → Vet |
| `serviceId` | ObjectId | → Service |
| `fechaHora` | Date | inicio UTC |
| `motivo` | string? | |
| `estado` | enum | ver transiciones |
| `notas` | string? | |
| `createdAt` | Date | server-only |

**Índices** (obligatorios): `{ vetId: 1, fechaHora: 1 }`; `{ fechaHora: 1 }`; `{ ownerId: 1 }` para historial.

**Ocupación**: intervalo semiabierto `[fechaHora, fechaHora + service.duracionMin)`. **Activa** = `estado !== "cancelada"`.

## Enums

```text
Especie      = perro | gato | ave | roedor | reptil | otro
EstadoCita   = pendiente | confirmada | completada | cancelada
DiaSemana    = lun | mar | mie | jue | vie | sab | dom
```

## State transitions (Appointment)

```text
          alta
            │
            ▼
       pendiente ──cancelar──► cancelada
            │
         confirmar
            │
            ▼
       confirmada ──cancelar──► cancelada
            │
         completar
            ▼
       completada     (terminal; no cancela)
```

- Cancelar permitido desde `pendiente` o `confirmada`.
- Completar solo desde `confirmada` (completar un pendiente se permite en UI como atajo: `pendiente` → `completada` si el staff lo indica; default del lab: pendiente → confirmada → completada). **Default de implementación**: `pendiente` → `confirmada` → `completada`, o `cancelada` desde pendiente/confirmada. Completar desde pendiente MUST rechazarse o pasar por confirmada; se elige **permitir completar solo desde confirmada** para que el ciclo sea testeable.

## Derived types

- **Slot**: `{ inicio: ISO, fin: ISO, disponible: boolean }`. Grilla 30 min en hora local del vet para `GET /api/disponibilidad`.
- **AppointmentView**: cita con `owner { _id, nombre, apellido }`, `pet { _id, nombre, especie }`, `vet { _id, nombre, especialidad }`, `service { _id, nombre, duracionMin }`.
- **NewAppointmentInput**: ids string + `fechaHora` ISO local + `motivo?`. El server normaliza a UTC.

## Relationships

```text
Owner 1 ──* Pet
Owner 1 ──* Appointment
Pet   1 ──* Appointment
Vet   1 ──* Appointment
Service 1 ──* Appointment
```

## Validation (server)

- Email de owner único; alta R13 aborta si el email existe (no crea pet).
- Pet siempre con `ownerId`.
- Alta de cita: campos presentes; pet.ownerId === ownerId; servicio `activo`; `fechaHora` dentro de una franja del vet ese día local; `[inicio, inicio+duracion)` sin solape con citas activas del mismo vet; no en el pasado (mismo día: se permiten huecos futuros; turnos estrictamente pasados se rechazan).
- Búsqueda: escape de regex; `q` vacío = listado paginado reciente (`createdAt` desc).

## Seed (mínimos del lab)

- ≥ 4 services con slug
- ≥ 3 vets con horarios
- ≥ 6 owners
- ≥ 8 pets
- ≥ 20 appointments en varias fechas, **varias hoy** en America/Montevideo
