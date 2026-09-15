"use client";

import { useActionState, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { OwnerClient } from "@/lib/models/owner";
import type { PetClient } from "@/lib/models/pet";
import type { VetClient } from "@/lib/models/vet";
import type { ServiceClient } from "@/lib/models/service";
import type { ActionResult } from "@/lib/models/shared";
import { createAppointment } from "@/actions/citas";
import { DateTime } from "luxon";
import { CLINIC_TZ } from "@/lib/tz";
import { Button } from "./Button";
import styles from "./AppointmentForm.module.css";

export function AppointmentForm({
  owners,
  pets,
  vets,
  services,
  defaultVetId,
  defaultFechaHora,
}: {
  owners: OwnerClient[];
  pets: PetClient[];
  vets: VetClient[];
  services: ServiceClient[];
  defaultVetId?: string;
  defaultFechaHora?: string;
}) {
  const queryClient = useQueryClient();
  const [ownerId, setOwnerId] = useState(owners[0]?._id ?? "");
  const [result, action, pending] = useActionState(
    async (prev: ActionResult | null, formData: FormData) => {
      const res = await createAppointment(prev, formData);
      if (res.ok) {
        await queryClient.invalidateQueries({ queryKey: ["slots"] });
      }
      return res;
    },
    null,
  );
  const ownerPets = useMemo(
    () => pets.filter((p) => p.ownerId === ownerId),
    [pets, ownerId],
  );

  return (
    <form action={action} className={styles.form}>
      {result && !result.ok ? <p className={styles.error}>{result.error}</p> : null}
      {result?.ok ? <p>Turno creado.</p> : null}
      <div className={styles.grid}>
        <label className={styles.label}>
          Dueño
          <select
            className={styles.select}
            name="ownerId"
            value={ownerId}
            onChange={(e) => setOwnerId(e.target.value)}
            required
          >
            {owners.map((o) => (
              <option key={o._id} value={o._id}>
                {o.apellido}, {o.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.label}>
          Mascota
          <select className={styles.select} name="petId" required>
            {ownerPets.map((p) => (
              <option key={p._id} value={p._id}>
                {p.nombre}
              </option>
            ))}
          </select>
          {result && !result.ok && result.fieldErrors?.petId ? (
            <span className={styles.fieldError}>{result.fieldErrors.petId}</span>
          ) : null}
        </label>
        <label className={styles.label}>
          Veterinario
          <select className={styles.select} name="vetId" defaultValue={defaultVetId} required>
            {vets.map((v) => (
              <option key={v._id} value={v._id}>
                {v.nombre} · {v.especialidad}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.label}>
          Servicio
          <select className={styles.select} name="serviceId" required>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.nombre} ({s.duracionMin} min)
              </option>
            ))}
          </select>
        </label>
        <label className={styles.label}>
          Fecha y hora (ISO)
          <input
            className={styles.input}
            name="fechaHora"
            type="datetime-local"
            required
            defaultValue={defaultFechaHora ? toDatetimeLocal(defaultFechaHora) : undefined}
          />
        </label>
        <label className={styles.label}>
          Motivo
          <input className={styles.input} name="motivo" maxLength={200} />
        </label>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Agendando…" : "Agendar turno"}
      </Button>
    </form>
  );
}

function toDatetimeLocal(iso: string): string {
  return DateTime.fromISO(iso, { zone: "utc" }).setZone(CLINIC_TZ).toFormat("yyyy-LL-dd'T'HH:mm");
}

