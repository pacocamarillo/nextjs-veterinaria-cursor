import { ESTADOS_CITA, type EstadoCita } from "@/lib/models/shared";
import { getAppointmentsByDate } from "@/lib/data/appointments";
import { todayYmd } from "@/lib/tz";
import { AppointmentCard } from "@/components/AppointmentCard";
import { Button } from "@/components/Button";
import styles from "../ui.module.css";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; estado?: string }>;
}) {
  const sp = await searchParams;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(sp.date ?? "") ? sp.date! : todayYmd();
  const estado = ESTADOS_CITA.includes(sp.estado as EstadoCita)
    ? (sp.estado as EstadoCita)
    : "";
  const { items, counts } = await getAppointmentsByDate(date, estado);
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Citas del día</h1>
        <p className={styles.lede}>Datos vivos por request · America/Montevideo</p>
      </header>
      <form className={styles.filters} method="GET">
        <label className={styles.label}>
          Fecha
          <input className={styles.input} type="date" name="date" defaultValue={date} />
        </label>
        <label className={styles.label}>
          Estado
          <select className={styles.select} name="estado" defaultValue={estado}>
            <option value="">Todos</option>
            {ESTADOS_CITA.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit">Filtrar</Button>
      </form>
      <div className={styles.counts}>
        {ESTADOS_CITA.map((s) => (
          <span key={s} className={styles.pill}>
            {s}: {counts[s]}
          </span>
        ))}
      </div>
      <div className={styles.list}>
        {items.length === 0 ? (
          <p className={styles.muted}>No hay citas para esta fecha.</p>
        ) : (
          items.map((a) => <AppointmentCard key={a._id} appointment={a} href={`/cita/${a._id}`} />)
        )}
      </div>
    </div>
  );
}
