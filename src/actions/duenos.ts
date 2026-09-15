"use server";

import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import type { Owner } from "../lib/models/owner";
import type { Pet } from "../lib/models/pet";
import type { ActionResult, Especie } from "../lib/models/shared";
import { ESPECIES } from "../lib/models/shared";
import { getDb } from "../lib/db";

function isEspecie(v: string): v is Especie {
  return (ESPECIES as string[]).includes(v);
}

export async function registerOwnerWithPet(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const apellido = String(formData.get("apellido") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const direccion = String(formData.get("direccion") ?? "").trim();
  const petNombre = String(formData.get("petNombre") ?? "").trim();
  const especie = String(formData.get("especie") ?? "");
  const raza = String(formData.get("raza") ?? "").trim();
  const pesoRaw = String(formData.get("pesoKg") ?? "").trim();
  const notas = String(formData.get("notas") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (!nombre) fieldErrors.nombre = "Nombre requerido";
  if (!apellido) fieldErrors.apellido = "Apellido requerido";
  if (!email || !email.includes("@")) fieldErrors.email = "Email inválido";
  if (!telefono) fieldErrors.telefono = "Teléfono requerido";
  if (!petNombre) fieldErrors.petNombre = "Nombre de mascota requerido";
  if (!isEspecie(especie)) fieldErrors.especie = "Especie inválida";
  let pesoKg: number | undefined;
  if (pesoRaw) {
    pesoKg = Number(pesoRaw);
    if (!Number.isFinite(pesoKg) || pesoKg <= 0) fieldErrors.pesoKg = "Peso debe ser > 0";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Revisá los campos", fieldErrors };
  }

  const db = await getDb();
  const owners = db.collection<Owner>("owners");
  const existing = await owners.findOne({ email });
  if (existing) {
    return { ok: false, error: "Ya existe un dueño con ese email", fieldErrors: { email: "Email duplicado" } };
  }

  const ownerId = new ObjectId();
  const owner: Owner = {
    _id: ownerId,
    nombre,
    apellido,
    email,
    telefono,
    direccion: direccion || undefined,
    createdAt: new Date(),
  };
  await owners.insertOne(owner);

  try {
    const pet: Pet = {
      _id: new ObjectId(),
      ownerId,
      nombre: petNombre,
      especie: especie as Especie,
      raza: raza || undefined,
      pesoKg,
      notas: notas || undefined,
    };
    await db.collection<Pet>("pets").insertOne(pet);
  } catch {
    await owners.deleteOne({ _id: ownerId });
    return { ok: false, error: "No se pudo crear la mascota; se revirtió el alta del dueño" };
  }

  redirect(`/duenos/${ownerId.toHexString()}`);
}
