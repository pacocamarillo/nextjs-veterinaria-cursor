"use client";

import { useActionState } from "react";
import type { VetClient } from "@/lib/models/vet";
import { DIAS_SEMANA } from "@/lib/models/shared";
import { updateVet } from "@/actions/catalogo";
import { Button } from "./Button";
import styles from "./AppointmentForm.module.css";

export function VetEditForm({ vet }: { vet: VetClient }) {
  const [result, action, pending] = useActionState(updateVet, null);
  return (
    <form action={action} className={styles.form}>
      <input type="hidden" name="id" value={vet._id} />
      {result && !result.ok ? <p className={styles.error}>{result.error}</p> : null}
      {result?.ok ? <p>Guardado. El directorio se actualiza al instante.</p> : null}
      <div className={styles.grid}>
        <label className={styles.label}>
          Nombre
          <input className={styles.input} name="nombre" defaultValue={vet.nombre} required />
        </label>
        <label className={styles.label}>
          Especialidad
          <input className={styles.input} name="especialidad" defaultValue={vet.especialidad} required />
        </label>
        <label className={styles.label}>
          Foto URL
          <input className={styles.input} name="fotoUrl" defaultValue={vet.fotoUrl ?? ""} />
        </label>
        <label className={styles.label}>
          Bio
          <textarea className={styles.textarea} name="bio" rows={3} defaultValue={vet.bio ?? ""} />
        </label>
        {DIAS_SEMANA.map((dia) => {
          const franja = vet.horarios[dia]?.[0];
          return (
            <label key={dia} className={styles.label}>
              {dia} (desde / hasta)
              <span>
                <input
                  className={styles.input}
                  name={`horarios.${dia}.desde`}
                  defaultValue={franja?.desde ?? ""}
                  placeholder="09:00"
                />
                <input
                  className={styles.input}
                  name={`horarios.${dia}.hasta`}
                  defaultValue={franja?.hasta ?? ""}
                  placeholder="13:00"
                />
              </span>
            </label>
          );
        })}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Guardar veterinario"}
      </Button>
    </form>
  );
}
