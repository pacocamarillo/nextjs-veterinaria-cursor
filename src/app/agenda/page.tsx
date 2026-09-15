import { getVets } from "@/lib/data/vets";
import { getOwners } from "@/lib/data/owners";
import { getPetsByOwnerId } from "@/lib/data/pets";
import { getActiveServices } from "@/lib/data/services";
import { getAllAppointmentViews } from "@/lib/data/appointments";
import { AgendaBoard } from "@/components/AgendaBoard";
import styles from "../ui.module.css";

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  const [vets, owners, services, appointments] = await Promise.all([
    getVets(),
    getOwners(),
    getActiveServices(),
    getAllAppointmentViews(),
  ]);
  const pets = (await Promise.all(owners.map((o) => getPetsByOwnerId(o._id)))).flat();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Agenda</h1>
        <p className={styles.lede}>
          Interacción 100% client-side. Los huecos salen de /api/disponibilidad (TanStack Query).
        </p>
      </header>
      <AgendaBoard
        vets={vets}
        appointments={appointments}
        owners={owners}
        pets={pets}
        services={services}
      />
    </div>
  );
}
