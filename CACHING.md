# CACHING.md — VetLab

Mapa de frescura por ruta (Next.js 16, **Cache Components desactivado**: ISR clásico).

| Ruta | Request Memoization | Data Cache | Full Route Cache | Router Cache | Invalidación |
| ---- | ------------------- | ---------- | ---------------- | ------------ | ------------ |
| `/` redirect | n/a | n/a | estático | n/a | — |
| `/veterinarios` | `cache()` no; `unstable_cache` tag `vets` | sí, 3600s + tag | ISR ○ / ISR | cliente | `revalidateTag('vets','max')` + `revalidatePath` al editar |
| `/dashboard` | `cache()` de React por request en lecturas tagged | **no** (`force-dynamic`) | **no** `ƒ` | se refresca tras Server Action | `revalidatePath('/dashboard')` |
| `/duenos` | por request | no | `ƒ` por `searchParams` | URL es la fuente de verdad | navegar GET |
| `/duenos/[id]` | `getOwnerById` usa `cache()` en el mismo render (header + metadata) | no | dinámico | streaming | — |
| `/agenda` | props iniciales una vez | no | `ƒ` | UI client | `invalidateQueries(['slots'])` |
| `GET /api/disponibilidad` | no | **no-store** | n/a | TanStack Query `staleTime` 30s | invalidate post-alta |
| `/reservar` | shell del page; hueco en Suspense | no (hijo async) | shell vs hueco (PPR-equivalente sin `cacheComponents`) | — | — |
| Server Actions | n/a | n/a | n/a | refresh del árbol | `revalidatePath` / `revalidateTag` |

## Experimento reproducible (dato preparado vs vivo)

1. `npm run build && npm start`
2. Abrir `/veterinarios` (copia ISR). Editar un vet en `/veterinarios/[id]/editar` y recargar el directorio: el cambio se ve **ya** (`revalidateTag` + `revalidatePath`), sin esperar 3600s.
3. Abrir `/dashboard`, cambiar una cita, recargar: el tablero **siempre** lee Mongo (`force-dynamic`). No hay ventana de copia.
4. En `next build`, `/veterinarios` no debe salir `ƒ` por accidente; `/dashboard` sí.

Next 16 removió `experimental.ppr`. El UX de `/reservar` (marco inmediato + Suspense) es el equivalente documentado; no se activa `cacheComponents` para no romper ISR de R04.
