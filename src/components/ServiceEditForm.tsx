"use client";

import { useActionState } from "react";
import type { ServiceClient } from "@/lib/models/service";
import { updateService } from "@/actions/catalogo";
import { Button } from "./Button";
import styles from "./AppointmentForm.module.css";

export function ServiceEditForm({ service }: { service: ServiceClient }) {
  const [result, action, pending] = useActionState(updateService, null);
  return (
    <form action={action} className={styles.form}>
      <input type="hidden" name="id" value={service._id} />
      {result && !result.ok ? <p className={styles.error}>{result.error}</p> : null}
      {result?.ok ? <p>Servicio actualizado.</p> : null}
      <div className={styles.grid}>
        <label className={styles.label}>
          Nombre
          <input className={styles.input} name="nombre" defaultValue={service.nombre} required />
        </label>
        <label className={styles.label}>
          Descripción
          <textarea
            className={styles.textarea}
            name="descripcion"
            rows={3}
            defaultValue={service.descripcion}
            required
          />
        </label>
        <label className={styles.label}>
          Duración (min)
          <input
            className={styles.input}
            name="duracionMin"
            type="number"
            min={1}
            step={1}
            defaultValue={service.duracionMin}
            required
          />
        </label>
        <label className={styles.label}>
          Precio (referencia)
          <input
            className={styles.input}
            name="precio"
            type="number"
            min={0}
            step="1"
            defaultValue={service.precio}
            required
          />
        </label>
        <label className={styles.label}>
          Activo
          <input name="activo" type="checkbox" defaultChecked={service.activo} />
        </label>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Guardar servicio"}
      </Button>
    </form>
  );
}
