import Link from "next/link";
import { getServices } from "@/lib/data/services";
import { Card } from "@/components/Card";
import styles from "../ui.module.css";

export const dynamic = "force-dynamic";

export default async function ServiciosPage() {
  const services = await getServices();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Servicios</h1>
        <p className={styles.lede}>Duración y precio de referencia interna (no hay cobros).</p>
      </header>
      <div className={styles.list}>
        {services.map((s) => (
          <Card key={s._id}>
            <h2>
              <Link href={`/servicios/${s._id}/editar`}>{s.nombre}</Link>
            </h2>
            <p className={styles.muted}>
              {s.duracionMin} min · ${s.precio} · {s.activo ? "activo" : "inactivo"} · {s.slug}
            </p>
            <p>{s.descripcion}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
