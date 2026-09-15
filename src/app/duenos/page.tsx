import Link from "next/link";
import { searchOwners } from "@/lib/data/owners";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import styles from "../ui.module.css";

export const dynamic = "force-dynamic";

export default async function DuenosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const page = Number(sp.page ?? "1") || 1;
  const { items, total, pageSize } = await searchOwners(q, page);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Dueños</h1>
        <p className={styles.lede}>La búsqueda vive en la URL y se puede compartir.</p>
      </header>
      <form className={styles.filters} method="GET">
        <label className={styles.label}>
          Buscar
          <input
            className={styles.input}
            name="q"
            defaultValue={q}
            placeholder="Nombre, email o teléfono"
          />
        </label>
        <input type="hidden" name="page" value="1" />
        <Button type="submit">Buscar</Button>
        <Link href="/duenos/nuevo">Nuevo dueño</Link>
      </form>
      <div className={styles.list}>
        {items.length === 0 ? (
          <p className={styles.muted}>Sin resultados.</p>
        ) : (
          items.map((o) => (
            <Card key={o._id}>
              <h2>
                <Link href={`/duenos/${o._id}`}>
                  {o.apellido}, {o.nombre}
                </Link>
              </h2>
              <p className={styles.muted}>
                {o.email} · {o.telefono}
              </p>
            </Card>
          ))
        )}
      </div>
      {pages > 1 ? (
        <p>
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={`/duenos?q=${encodeURIComponent(q)}&page=${p}`}>
              {p === page ? ` [${p}] ` : ` ${p} `}
            </Link>
          ))}
        </p>
      ) : null}
      <p className={styles.muted}>
        {total} dueño(s) · página {page}/{pages}
      </p>
    </div>
  );
}
