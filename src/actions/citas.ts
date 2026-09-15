"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import type { Appointment } from "../lib/models/appointment";
import type { ActionResult, EstadoCita } from "../lib/models/shared";
import type { Pet } from "../lib/models/pet";
import type { Vet } from "../lib/models/vet";
import type { Service } from "../lib/models/service";
import { getDb } from "../lib/db";
import { parseObjectId } from "../lib/ids";
import { getActiveAppointmentsForVetDay } from "../lib/data/appointments";
import { DateTime } from "luxon";
import {
  CLINIC_TZ,
  diaSemanaFromYmd,
  intervalsOverlap,
  isPastSlot,
  utcToLocalDateTime,
} from "../lib/tz";

const ALLOWED: Record<EstadoCita, EstadoCita[]> = {
  pendiente: ["confirmada", "cancelada"],
  confirmada: ["completada", "cancelada"],
  completada: [],
  cancelada: [],
};

export async function updateAppointmentEstado(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  const estado = String(formData.get("estado") ?? "") as EstadoCita;
  const oid = parseObjectId(id);
  if (!oid) return { ok: false, error: "Cita inválida" };
  if (!["pendiente", "confirmada", "completada", "cancelada"].includes(estado)) {
    return { ok: false, error: "Estado inválido" };
  }
  const db = await getDb();
  const col = db.collection<Appointment>("appointments");
  const current = await col.findOne({ _id: oid });
  if (!current) return { ok: false, error: "La cita no existe" };
  if (!ALLOWED[current.estado].includes(estado)) {
    return { ok: false, error: `No se puede pasar de ${current.estado} a ${estado}` };
  }
  await col.updateOne({ _id: oid }, { $set: { estado } });
  revalidatePath("/dashboard");
  revalidatePath("/agenda");
  return { ok: true, estado };
}

export async function createAppointment(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const ownerId = String(formData.get("ownerId") ?? "");
  const petId = String(formData.get("petId") ?? "");
  const vetId = String(formData.get("vetId") ?? "");
  const serviceId = String(formData.get("serviceId") ?? "");
  const fechaHoraIso = String(formData.get("fechaHora") ?? "");
  const motivoRaw = String(formData.get("motivo") ?? "").trim();
  const fieldErrors: Record<string, string> = {};
  const ownerOid = parseObjectId(ownerId);
  const petOid = parseObjectId(petId);
  const vetOid = parseObjectId(vetId);
  const serviceOid = parseObjectId(serviceId);
  if (!ownerOid) fieldErrors.ownerId = "Dueño requerido";
  if (!petOid) fieldErrors.petId = "Mascota requerida";
  if (!vetOid) fieldErrors.vetId = "Veterinario requerido";
  if (!serviceOid) fieldErrors.serviceId = "Servicio requerido";
  const start = parseFechaHora(fechaHoraIso);
  if (!start || Number.isNaN(start.getTime())) fieldErrors.fechaHora = "Fecha/hora inválida";
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Revisá los campos", fieldErrors };
  }
  if (!ownerOid || !petOid || !vetOid || !serviceOid || !start) {
    return { ok: false, error: "Datos incompletos" };
  }
  if (isPastSlot(start)) {
    return { ok: false, error: "No se puede agendar en el pasado", fieldErrors: { fechaHora: "Horario pasado" } };
  }

  const db = await getDb();
  const pet = await db.collection<Pet>("pets").findOne({ _id: petOid });
  if (!pet) return { ok: false, error: "Mascota inexistente" };
  if (pet.ownerId.toHexString() !== ownerOid.toHexString()) {
    return { ok: false, error: "La mascota no pertenece a ese dueño", fieldErrors: { petId: "No coincide con el dueño" } };
  }
  const service = await db.collection<Service>("services").findOne({ _id: serviceOid });
  if (!service || service.activo === false) {
    return { ok: false, error: "Servicio no disponible" };
  }
  const vet = await db.collection<Vet>("vets").findOne({ _id: vetOid });
  if (!vet) return { ok: false, error: "Veterinario inexistente" };

  const local = utcToLocalDateTime(start);
  const ymd = local.toFormat("yyyy-LL-dd");
  const hhmm = local.toFormat("HH:mm");
  const dia = diaSemanaFromYmd(ymd);
  const franjas = dia ? (vet.horarios[dia] ?? []) : [];
  const end = new Date(start.getTime() + service.duracionMin * 60_000);
  const endHm = utcToLocalDateTime(end).toFormat("HH:mm");
  const inHours = franjas.some((f) => hhmm >= f.desde && endHm <= f.hasta && hhmm < f.hasta);
  if (!inHours) {
    return { ok: false, error: "Fuera del horario de atención de ese veterinario" };
  }

  const occupied = await getActiveAppointmentsForVetDay(vetOid, ymd);
  const overlaps = occupied.some((o) => intervalsOverlap(start, end, o.start, o.end));
  if (overlaps) {
    return { ok: false, error: "Ese tramo ya está ocupado para el veterinario" };
  }

  const doc: Appointment = {
    _id: new ObjectId(),
    ownerId: ownerOid,
    petId: petOid,
    vetId: vetOid,
    serviceId: serviceOid,
    fechaHora: start,
    motivo: motivoRaw || undefined,
    estado: "pendiente",
    createdAt: new Date(),
  };
  await db.collection<Appointment>("appointments").insertOne(doc);
  revalidatePath("/dashboard");
  revalidatePath("/agenda");
  return { ok: true, id: doc._id.toHexString() };
}

function parseFechaHora(raw: string): Date | null {
  if (!raw) return null;
  const dt = DateTime.fromISO(raw, { zone: CLINIC_TZ });
  if (!dt.isValid) return null;
  return dt.toUTC().toJSDate();
}
