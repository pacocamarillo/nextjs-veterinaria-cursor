# Contract: Server Actions

No son HTTP públicos; se invocan desde forms (`action={fn}`) o `useActionState`. Validación **siempre** en el server.

## `createAppointment` (R11)

**Input** (`NewAppointmentInput`): `ownerId`, `petId`, `vetId`, `serviceId`, `fechaHora` (ISO), `motivo?`.

**Success**: `{ ok: true, id: IdString }`. Side effects: insert `pendiente`; `revalidatePath('/dashboard')`; invalidar tag/path de slots (y `revalidatePath('/agenda')` si aplica). El cliente MUST `invalidateQueries(['slots'])`.

**Failure**: `{ ok: false, error: string, fieldErrors?: Record<string, string> }` — solape, fuera de horario, ids inválidos, pet no pertenece al dueño, servicio inactivo, doble submit.

## `updateAppointmentEstado` (R12)

**Input**: `{ id: IdString, estado: EstadoCita }`.

**Success**: `{ ok: true, estado }`. `revalidatePath('/dashboard')`; si `cancelada`, la disponibilidad se libera (siguiente GET fresco).

**Failure**: transición ilegal o id inexistente → `{ ok: false, error }`. La UI hace rollback de `useOptimistic`.

## `registerOwnerWithPet` (R13)

**Input**: campos Owner (sin `_id`/`createdAt`) + campos Pet (sin `ownerId`).

**Success**: no retorna JSON al cliente; `redirect('/duenos/' + ownerId)`. `redirect()` MUST quedar fuera de un `try/catch` que lo trague.

**Failure**: `{ ok: false, error, fieldErrors }` — email duplicado, validación. Transacción lógica: si falla el pet después del owner, compensar (borrar owner) o insertar en orden y abortar antes si la validación de pet falla primero. **Orden**: validar ambos → insert owner → insert pet → redirect.

## `updateVet` / `updateService` (R05 / US7)

**Input**: id + campos editables (vet: nombre, especialidad, bio, fotoUrl, horarios; service: nombre, descripcion, duracionMin, precio, activo).

**Success**: persist + `revalidateTag('vets')` + `revalidatePath('/veterinarios')`.

**Failure**: validación / id inexistente.
