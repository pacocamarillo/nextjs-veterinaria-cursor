import { OwnerPetForm } from "@/components/OwnerPetForm";
import styles from "../../ui.module.css";

export default function NuevoDuenoPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Registrar dueño y primera mascota</h1>
        <p className={styles.lede}>Se crean juntos; el email del dueño es único.</p>
      </header>
      <OwnerPetForm />
    </div>
  );
}
