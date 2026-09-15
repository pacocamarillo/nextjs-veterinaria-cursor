import { getOwners } from "@/lib/data/owners";
import { getPetsByOwnerId } from "@/lib/data/pets";
import { getVets } from "@/lib/data/vets";
import { getActiveServices } from "@/lib/data/services";
import { AppointmentForm } from "@/components/AppointmentForm";
import { Skeleton } from "@/components/Skeleton";
import { Suspense } from "react";
import styles from "../ui.module.css";

export default function ReservarPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Reservar turno</h1>
        <p className={styles.lede}>
          Clínica de barrio · el marco estático llega ya; el formulario (dato vivo) se
          rellena a continuación.
        </p>
      </header>
      <Suspense fallback={<Skeleton lines={8} />}>
        <ReservarFormSlot />
      </Suspense>
    </div>
  );
}

async function ReservarFormSlot() {
  const [owners, vets, services] = await Promise.all([
    getOwners(),
    getVets(),
    getActiveServices(),
  ]);
  const pets = (await Promise.all(owners.map((o) => getPetsByOwnerId(o._id)))).flat();
  return (
    <AppointmentForm owners={owners} pets={pets} vets={vets} services={services} />
  );
}
