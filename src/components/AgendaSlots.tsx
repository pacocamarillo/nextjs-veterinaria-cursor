"use client";

import { useQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";
import type { Slot } from "@/lib/models/appointment";
import { CLINIC_TZ } from "@/lib/tz";
import styles from "./AgendaCalendar.module.css";

async function fetchSlots(vetId: string, date: string): Promise<Slot[]> {
  const res = await fetch(`/api/disponibilidad?vetId=${encodeURIComponent(vetId)}&date=${encodeURIComponent(date)}`);
  if (!res.ok) throw new Error("No se pudo cargar la disponibilidad");
  const json = (await res.json()) as { slots: Slot[] };
  return json.slots;
}

export function AgendaSlots({
  vetId,
  date,
  onPickSlot,
}: {
  vetId: string;
  date: string;
  onPickSlot: (vetId: string, inicioIso: string) => void;
}) {
  const { data, isLoading, isError, error, isPlaceholderData } = useQuery({
    queryKey: ["slots", vetId, date],
    queryFn: () => fetchSlots(vetId, date),
    enabled: Boolean(vetId && date),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  if (isLoading) return <p>Cargando huecos…</p>;
  if (isError) return <p>Error: {error.message}</p>;
  if (!data || data.length === 0) return <p>Sin franjas este día.</p>;

  return (
    <div className={styles.grid} data-placeholder={isPlaceholderData ? "true" : "false"}>
      {data.map((slot) => {
        const label = DateTime.fromISO(slot.inicio, { zone: "utc" }).setZone(CLINIC_TZ).toFormat("HH:mm");
        if (!slot.disponible) {
          return (
            <div key={slot.inicio} className={`${styles.slot} ${styles.slotBusy}`}>
              {label} ocupado
            </div>
          );
        }
        return (
          <button
            key={slot.inicio}
            type="button"
            className={styles.slot}
            onClick={() => onPickSlot(vetId, slot.inicio)}
          >
            {label} libre
          </button>
        );
      })}
    </div>
  );
}
