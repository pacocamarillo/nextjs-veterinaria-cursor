import type { AppointmentViewClient } from "@/lib/models/appointment";
import { formatDateTime } from "@/lib/tz";
import { AppointmentStatusControls } from "./AppointmentStatusControls";

export function CitaDetalle({ appointment }: { appointment: AppointmentViewClient }) {
  return (
    <article>
      <h1>
        {appointment.pet.nombre} · {appointment.service.nombre}
      </h1>
      <p>
        {formatDateTime(new Date(appointment.fechaHora))} · {appointment.vet.nombre} (
        {appointment.service.duracionMin} min)
      </p>
      <p>
        Dueño: {appointment.owner.nombre} {appointment.owner.apellido}
      </p>
      {appointment.motivo ? <p>Motivo: {appointment.motivo}</p> : null}
      <p>Estado: {appointment.estado}</p>
      <AppointmentStatusControls id={appointment._id} estado={appointment.estado} />
    </article>
  );
}
