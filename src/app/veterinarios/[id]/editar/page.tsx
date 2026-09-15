import { notFound } from "next/navigation";
import { getVetById } from "@/lib/data/vets";
import { VetEditForm } from "@/components/VetEditForm";
import styles from "../../../ui.module.css";

export const dynamic = "force-dynamic";

export default async function EditarVetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vet = await getVetById(id);
  if (!vet) notFound();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Editar {vet.nombre}</h1>
        <p className={styles.lede}>Al guardar se invalida el cache del directorio.</p>
      </header>
      <VetEditForm vet={vet} />
    </div>
  );
}
