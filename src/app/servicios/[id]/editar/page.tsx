import { notFound } from "next/navigation";
import { getServiceById } from "@/lib/data/services";
import { ServiceEditForm } from "@/components/ServiceEditForm";
import styles from "../../../ui.module.css";

export const dynamic = "force-dynamic";

export default async function EditarServicioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await getServiceById(id);
  if (!service) notFound();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Editar {service.nombre}</h1>
      </header>
      <ServiceEditForm service={service} />
    </div>
  );
}
