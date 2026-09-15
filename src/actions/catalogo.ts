"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import type { ActionResult, DiaSemana, Horarios } from "../lib/models/shared";
import { DIAS_SEMANA } from "../lib/models/shared";
import type { Vet } from "../lib/models/vet";
import type { Service } from "../lib/models/service";
import { getDb } from "../lib/db";
import { parseObjectId } from "../lib/ids";

function parseHorarios(formData: FormData): Horarios {
  const horarios: Horarios = {};
  for (const dia of DIAS_SEMANA) {
    const desde = String(formData.get(`horarios.${dia}.desde`) ?? "").trim();
    const hasta = String(formData.get(`horarios.${dia}.hasta`) ?? "").trim();
    if (desde && hasta && desde < hasta) {
      horarios[dia as DiaSemana] = [{ desde, hasta }];
    }
  }
  return horarios;
}

function bustVetsCache() {
  revalidateTag("vets", "max");
  revalidatePath("/veterinarios");
}

export async function updateVet(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  const oid = parseObjectId(id);
  if (!oid) return { ok: false, error: "Veterinario inválido" };
  const nombre = String(formData.get("nombre") ?? "").trim();
  const especialidad = String(formData.get("especialidad") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const fotoUrl = String(formData.get("fotoUrl") ?? "").trim();
  const fieldErrors: Record<string, string> = {};
  if (!nombre) fieldErrors.nombre = "Nombre requerido";
  if (!especialidad) fieldErrors.especialidad = "Especialidad requerida";
  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: "Revisá los campos", fieldErrors };
  }
  const db = await getDb();
  const res = await db.collection<Vet>("vets").updateOne(
    { _id: oid },
    {
      $set: {
        nombre,
        especialidad,
        bio: bio || undefined,
        fotoUrl: fotoUrl || undefined,
        horarios: parseHorarios(formData),
      },
    },
  );
  if (res.matchedCount === 0) return { ok: false, error: "Veterinario inexistente" };
  bustVetsCache();
  return { ok: true, id };
}

export async function updateService(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  const oid = parseObjectId(id);
  if (!oid) return { ok: false, error: "Servicio inválido" };
  const nombre = String(formData.get("nombre") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const duracionMin = Number(formData.get("duracionMin"));
  const precio = Number(formData.get("precio"));
  const activo = String(formData.get("activo") ?? "") === "on";
  const fieldErrors: Record<string, string> = {};
  if (!nombre) fieldErrors.nombre = "Nombre requerido";
  if (!descripcion) fieldErrors.descripcion = "Descripción requerida";
  if (!Number.isInteger(duracionMin) || duracionMin <= 0) {
    fieldErrors.duracionMin = "Duración debe ser un entero > 0";
  }
  if (!Number.isFinite(precio) || precio < 0) fieldErrors.precio = "Precio debe ser ≥ 0";
  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: "Revisá los campos", fieldErrors };
  }
  const db = await getDb();
  const res = await db.collection<Service>("services").updateOne(
    { _id: oid },
    { $set: { nombre, descripcion, duracionMin, precio, activo } },
  );
  if (res.matchedCount === 0) return { ok: false, error: "Servicio inexistente" };
  bustVetsCache();
  return { ok: true, id };
}
