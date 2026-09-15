import { getVetsForDirectory } from "@/lib/data/vets";
import { VetCard } from "@/components/VetCard";
import styles from "../ui.module.css";

export const revalidate = 3600;

export default async function VeterinariosPage() {
  const vets = await getVetsForDirectory();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Veterinarios</h1>
        <p className={styles.lede}>Directorio ISR · revalidate 3600s · tag vets</p>
      </header>
      <div className={styles.grid}>
        {vets.map((v) => (
          <VetCard key={v._id} vet={v} editHref={`/veterinarios/${v._id}/editar`} />
        ))}
      </div>
    </div>
  );
}
