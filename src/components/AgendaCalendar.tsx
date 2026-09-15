"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DateTime } from "luxon";
import type { AppointmentViewClient } from "@/lib/models/appointment";
import type { EstadoCita } from "@/lib/models/shared";
import { ESTADOS_CITA } from "@/lib/models/shared";
import type { VetClient } from "@/lib/models/vet";
import { CLINIC_TZ } from "@/lib/tz";
import { AgendaSlots } from "./AgendaSlots";
import { Button } from "./Button";
import styles from "./AgendaCalendar.module.css";

type View = "dia" | "semana";

export function AgendaCalendar({
  vets,
  appointments,
  onPickSlot,
}: {
  vets: VetClient[];
  appointments: AppointmentViewClient[];
  onPickSlot: (vetId: string, inicioIso: string) => void;
}) {
  const [view, setView] = useState<View>("dia");
  const [date, setDate] = useState(() => DateTime.now().setZone(CLINIC_TZ).toFormat("yyyy-LL-dd"));
  const [vetId, setVetId] = useState(vets[0]?._id ?? "");
  const [estado, setEstado] = useState<EstadoCita | "">("");

  const days = useMemo(() => {
    const start = DateTime.fromFormat(date, "yyyy-LL-dd", { zone: CLINIC_TZ });
    if (view === "dia") return [start.toFormat("yyyy-LL-dd")];
    const monday = start.startOf("week");
    return Array.from({ length: 7 }, (_, i) => monday.plus({ days: i }).toFormat("yyyy-LL-dd"));
  }, [date, view]);

  function shift(delta: number) {
    const start = DateTime.fromFormat(date, "yyyy-LL-dd", { zone: CLINIC_TZ });
    const next = view === "dia" ? start.plus({ days: delta }) : start.plus({ weeks: delta });
    setDate(next.toFormat("yyyy-LL-dd"));
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <Button type="button" variant="ghost" size="sm" onClick={() => shift(-1)}>
          Anterior
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => shift(1)}>
          Siguiente
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setView(view === "dia" ? "semana" : "dia")}>
          Vista {view === "dia" ? "semana" : "día"}
        </Button>
        <input
          className={styles.input}
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <select className={styles.select} value={vetId} onChange={(e) => setVetId(e.target.value)}>
          {vets.map((v) => (
            <option key={v._id} value={v._id}>
              {v.nombre}
            </option>
          ))}
        </select>
        <select
          className={styles.select}
          value={estado}
          onChange={(e) => setEstado(e.target.value as EstadoCita | "")}
        >
          <option value="">Todos los estados</option>
          {ESTADOS_CITA.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {days.map((d) => (
        <DayColumn
          key={d}
          ymd={d}
          vetId={vetId}
          estado={estado}
          appointments={appointments}
          onPickSlot={onPickSlot}
        />
      ))}
    </div>
  );
}

function DayColumn({
  ymd,
  vetId,
  estado,
  appointments,
  onPickSlot,
}: {
  ymd: string;
  vetId: string;
  estado: EstadoCita | "";
  appointments: AppointmentViewClient[];
  onPickSlot: (vetId: string, inicioIso: string) => void;
}) {
  const events = appointments.filter((a) => {
    const local = DateTime.fromISO(a.fechaHora, { zone: "utc" }).setZone(CLINIC_TZ).toFormat("yyyy-LL-dd");
    if (local !== ymd) return false;
    if (vetId && a.vet._id !== vetId) return false;
    if (estado && a.estado !== estado) return false;
    return true;
  });
  return (
    <section>
      <h3>{ymd}</h3>
      <div className={styles.grid}>
        {events.map((a) => {
          const start = DateTime.fromISO(a.fechaHora, { zone: "utc" }).setZone(CLINIC_TZ);
          const top = (start.hour - 8) * 48 + start.minute;
          return (
            <Link
              key={a._id}
              href={`/cita/${a._id}`}
              className={`${styles.slot} ${styles.slotBusy}`}
              style={{ position: "relative", top: `${Math.max(top, 0)}px` }}
            >
              <span className={styles.event}>
                {start.toFormat("HH:mm")} {a.pet.nombre} · {a.service.nombre}
              </span>
              <span className={styles.status}>{a.estado}</span>
            </Link>
          );
        })}
      </div>
      <AgendaSlots vetId={vetId} date={ymd} onPickSlot={onPickSlot} />
    </section>
  );
}
