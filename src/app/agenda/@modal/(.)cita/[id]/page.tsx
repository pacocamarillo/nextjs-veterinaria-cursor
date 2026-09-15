import { notFound } from "next/navigation";
import { getAppointmentViewById } from "@/lib/data/appointments";
import { CitaDetalle } from "@/components/CitaDetalle";
import { Modal } from "@/components/Modal";

export default async function CitaModalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const appointment = await getAppointmentViewById(id);
  if (!appointment) notFound();
  return (
    <Modal>
      <CitaDetalle appointment={appointment} />
    </Modal>
  );
}
