"use client";

import { useActionState, useOptimistic } from "react";
import type { ActionResult, EstadoCita } from "@/lib/models/shared";
import { updateAppointmentEstado } from "@/actions/citas";
import { Button } from "./Button";
import styles from "./AppointmentStatusControls.module.css";

function nextActions(estado: EstadoCita): Array<{ estado: EstadoCita; label: string; variant: "primary" | "danger" }> {
  if (estado === "pendiente") {
    return [
      { estado: "confirmada", label: "Confirmar", variant: "primary" },
      { estado: "cancelada", label: "Cancelar", variant: "danger" },
    ];
  }
  if (estado === "confirmada") {
    return [
      { estado: "completada", label: "Completar", variant: "primary" },
      { estado: "cancelada", label: "Cancelar", variant: "danger" },
    ];
  }
  return [];
}

export function AppointmentStatusControls({ id, estado }: { id: string; estado: EstadoCita }) {
  const [optimistic, setOptimistic] = useOptimistic(estado);
  const [result, action, pending] = useActionState(
    async (prev: ActionResult | null, formData: FormData) => {
      const next = String(formData.get("estado")) as EstadoCita;
      setOptimistic(next);
      return updateAppointmentEstado(prev, formData);
    },
    null,
  );
  const actions = nextActions(optimistic);
  if (actions.length === 0) return null;
  return (
    <div>
      <div className={styles.row}>
        {actions.map((a) => (
          <form key={a.estado} action={action}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="estado" value={a.estado} />
            <Button type="submit" size="sm" variant={a.variant} disabled={pending}>
              {a.label}
            </Button>
          </form>
        ))}
      </div>
      {result && !result.ok ? <p className={styles.error}>{result.error}</p> : null}
    </div>
  );
}
