# Contract: POST /api/revalidate

**Lab**: R05 (alternativa o complemento a la Server Action de catálogo)

## Request

```
POST /api/revalidate
Content-Type: application/json
```

```json
{
  "tag": "vets",
  "path": "/veterinarios"
}
```

| Campo | Requerido | Default |
| ----- | --------- | ------- |
| `tag` | no | `vets` |
| `path` | no | `/veterinarios` |

Opcional en implementación: header `x-revalidate-secret` comparado con `REVALIDATE_SECRET` de env (si está definido). Sin secret en `.env.example` el endpoint queda interno de lab.

## Behavior

1. `revalidateTag(tag)` (con perfil `'max'` si Next 16 lo exige).
2. `revalidatePath(path)`.
3. 200 `{ "revalidated": true, "tag", "path", "now": ISO }`.

## Errors

| Status | Cuando |
| ------ | ------ |
| 401 | secret configurado y ausente/incorrecto |
| 400 | JSON inválido |
| 500 | fallo de revalidación |

**Nota**: la edición de vet/servicio MUST llamar la misma invalidación **dentro de la Server Action** después del write. Este handler sirve para evidencia manual y para R05 “Route Handler”.
