import { notFound } from "next/navigation";
import { getAppointmentViewById } from "@/lib/data/appointments";
import { CitaDetalle } from "@/components/CitaDetalle";
import styles from "../../ui.module.css";

export default async function CitaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const appointment = await getAppointmentViewById(id);
  if (!appointment) notFound();
  return (
    <div className={styles.page}>
      <CitaDetalle appointment={appointment} />
    </div>
  );
}
