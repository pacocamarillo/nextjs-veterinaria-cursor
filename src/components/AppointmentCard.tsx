import Link from "next/link";
import clsx from "clsx";
import type { AppointmentViewClient } from "@/lib/models/appointment";
import { formatDateTime } from "@/lib/tz";
import { Card } from "./Card";
import { AppointmentStatusControls } from "./AppointmentStatusControls";
import styles from "./AppointmentCard.module.css";

export function AppointmentCard({
  appointment,
  href,
}: {
  appointment: AppointmentViewClient;
  href?: string;
}) {
  const when = formatDateTime(new Date(appointment.fechaHora));
  return (
    <Card>
      <div className={styles.card}>
        <div className={styles.top}>
          <div>
            <h3 className={styles.title}>
              {href ? (
                <Link href={href}>
                  {appointment.pet.nombre} · {appointment.service.nombre}
                </Link>
              ) : (
                `${appointment.pet.nombre} · ${appointment.service.nombre}`
              )}
            </h3>
            <p className={styles.meta}>
              {when} · {appointment.vet.nombre} · {appointment.owner.nombre}{" "}
              {appointment.owner.apellido}
            </p>
          </div>
          <span className={clsx(styles.badge, styles[appointment.estado])}>
            {appointment.estado}
          </span>
        </div>
        <AppointmentStatusControls id={appointment._id} estado={appointment.estado} />
      </div>
    </Card>
  );
}
