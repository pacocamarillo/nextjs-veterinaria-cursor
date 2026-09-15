# Contract: GET /api/disponibilidad

**Lab**: R14  
**Consumidores**: Client Components de `/agenda` (TanStack Query, R10)

## Request

```
GET /api/disponibilidad?vetId={IdString}&date={YYYY-MM-DD}
```

| Param  | Requerido | Formato | Notas |
| ------ | --------- | ------- | ----- |
| `vetId` | sí | ObjectId hex 24 chars | |
| `date`  | sí | `YYYY-MM-DD` | Día civil en America/Montevideo |

## Caching

- MUST ser dinámico: `export const dynamic = 'force-dynamic'` **o** headers `Cache-Control: no-store`.
- MUST NOT servir disponibilidad stale desde Data Cache / Full Route Cache.

## Response 200

```json
{
  "vetId": "665f…",
  "date": "2026-09-14",
  "slots": [
    { "inicio": "2026-09-14T12:00:00.000Z", "fin": "2026-09-14T12:30:00.000Z", "disponible": true },
    { "inicio": "2026-09-14T12:30:00.000Z", "fin": "2026-09-14T13:00:00.000Z", "disponible": false }
  ]
}
```

- `inicio` / `fin` en ISO UTC.
- Grilla de 30 minutos recortada a las franjas `horarios` del vet para ese `DiaSemana`.
- `disponible: false` si el slot se solapa con una cita **activa** (`estado !== "cancelada"`).
- Día sin franjas: `slots: []` (200, no error).

## Errors

| Status | Cuando |
| ------ | ------ |
| 400 | `vetId` o `date` ausente/mal formado |
| 404 | vet inexistente |
| 500 | fallo de DB |

Cuerpo error: `{ "error": "mensaje seguro para UI" }`.
