import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOwnerById } from "@/lib/data/owners";
import { getPetsByOwnerId } from "@/lib/data/pets";
import { getAppointmentsByOwnerId } from "@/lib/data/appointments";
import { Card } from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { AppointmentCard } from "@/components/AppointmentCard";
import styles from "../../ui.module.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const owner = await getOwnerById(id);
  if (!owner) return { title: "Dueño · VetLab" };
  return {
    title: `${owner.nombre} ${owner.apellido} · VetLab`,
    description: `Historia de ${owner.nombre} ${owner.apellido}`,
  };
}

export default async function DuenoPerfilPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const owner = await getOwnerById(id);
  if (!owner) notFound();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          {owner.nombre} {owner.apellido}
        </h1>
        <p className={styles.lede}>
          {owner.email} · {owner.telefono}
          {owner.direccion ? ` · ${owner.direccion}` : ""}
        </p>
      </header>
      <div className={styles.sections}>
        <Suspense fallback={<Skeleton lines={4} />}>
          <PetsSection ownerId={id} />
        </Suspense>
        <Suspense fallback={<Skeleton lines={5} />}>
          <AppointmentsSection ownerId={id} />
        </Suspense>
      </div>
    </div>
  );
}

async function delay(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

async function PetsSection({ ownerId }: { ownerId: string }) {
  await delay(800);
  const pets = await getPetsByOwnerId(ownerId);
  return (
    <section>
      <h2>Mascotas</h2>
      {pets.length === 0 ? (
        <p className={styles.muted}>Sin mascotas.</p>
      ) : (
        <div className={styles.list}>
          {pets.map((p) => (
            <Card key={p._id}>
              <strong>{p.nombre}</strong>
              <p className={styles.muted}>
                {p.especie}
                {p.raza ? ` · ${p.raza}` : ""}
                {p.pesoKg ? ` · ${p.pesoKg} kg` : ""}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

async function AppointmentsSection({ ownerId }: { ownerId: string }) {
  await delay(1400);
  const items = await getAppointmentsByOwnerId(ownerId);
  return (
    <section>
      <h2>Historial de citas</h2>
      {items.length === 0 ? (
        <p className={styles.muted}>Sin historial.</p>
      ) : (
        <div className={styles.list}>
          {items.map((a) => (
            <AppointmentCard key={a._id} appointment={a} href={`/cita/${a._id}`} />
          ))}
        </div>
      )}
    </section>
  );
}
