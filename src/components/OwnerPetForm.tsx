"use client";

import { useActionState } from "react";
import { ESPECIES } from "@/lib/models/shared";
import { registerOwnerWithPet } from "@/actions/duenos";
import { Button } from "./Button";
import styles from "./AppointmentForm.module.css";

export function OwnerPetForm() {
  const [result, action, pending] = useActionState(registerOwnerWithPet, null);
  return (
    <form action={action} className={styles.form}>
      {result && !result.ok ? <p className={styles.error}>{result.error}</p> : null}
      <div className={styles.grid}>
        <label className={styles.label}>
          Nombre
          <input className={styles.input} name="nombre" required />
        </label>
        <label className={styles.label}>
          Apellido
          <input className={styles.input} name="apellido" required />
        </label>
        <label className={styles.label}>
          Email
          <input className={styles.input} name="email" type="email" required />
        </label>
        <label className={styles.label}>
          Teléfono
          <input className={styles.input} name="telefono" required />
        </label>
        <label className={styles.label}>
          Dirección
          <input className={styles.input} name="direccion" />
        </label>
        <label className={styles.label}>
          Mascota
          <input className={styles.input} name="petNombre" required />
        </label>
        <label className={styles.label}>
          Especie
          <select className={styles.select} name="especie" required defaultValue="perro">
            {ESPECIES.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.label}>
          Raza
          <input className={styles.input} name="raza" />
        </label>
        <label className={styles.label}>
          Peso (kg)
          <input className={styles.input} name="pesoKg" type="number" step="0.1" min="0.1" />
        </label>
        <label className={styles.label}>
          Notas
          <input className={styles.input} name="notas" />
        </label>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Registrar dueño y mascota"}
      </Button>
    </form>
  );
}
