import "server-only";

import { cache } from "react";
import type { Collection, ObjectId } from "mongodb";
import type { Appointment, AppointmentViewClient } from "../models/appointment";
import type { EstadoCita } from "../models/shared";
import type { Owner } from "../models/owner";
import type { Pet } from "../models/pet";
import type { Vet } from "../models/vet";
import type { Service } from "../models/service";
import { getDb } from "../db";
import { parseObjectId, toIdString } from "../ids";
import { dayRangeUtc } from "../tz";

type StatusCounts = Record<EstadoCita, number>;

function emptyCounts(): StatusCounts {
  return { pendiente: 0, confirmada: 0, completada: 0, cancelada: 0 };
}

async function collections() {
  const db = await getDb();
  return {
    appointments: db.collection<Appointment>("appointments"),
    owners: db.collection<Owner>("owners"),
    pets: db.collection<Pet>("pets"),
    vets: db.collection<Vet>("vets"),
    services: db.collection<Service>("services"),
  };
}

export async function populateAppointment(
  appt: Appointment,
  cols?: {
    owners: Collection<Owner>;
    pets: Collection<Pet>;
    vets: Collection<Vet>;
    services: Collection<Service>;
  },
): Promise<AppointmentViewClient | null> {
  const c = cols ?? (await collections());
  const [owner, pet, vet, service] = await Promise.all([
    c.owners.findOne({ _id: appt.ownerId }),
    c.pets.findOne({ _id: appt.petId }),
    c.vets.findOne({ _id: appt.vetId }),
    c.services.findOne({ _id: appt.serviceId }),
  ]);
  if (!owner || !pet || !vet || !service) return null;
  return {
    _id: toIdString(appt._id),
    fechaHora: appt.fechaHora.toISOString(),
    motivo: appt.motivo,
    estado: appt.estado,
    notas: appt.notas,
    createdAt: appt.createdAt.toISOString(),
    owner: {
      _id: toIdString(owner._id),
      nombre: owner.nombre,
      apellido: owner.apellido,
    },
    pet: {
      _id: toIdString(pet._id),
      nombre: pet.nombre,
      especie: pet.especie,
    },
    vet: {
      _id: toIdString(vet._id),
      nombre: vet.nombre,
      especialidad: vet.especialidad,
    },
    service: {
      _id: toIdString(service._id),
      nombre: service.nombre,
      duracionMin: service.duracionMin,
    },
  };
}

export async function getAppointmentsByDate(
  ymd: string,
  estado?: EstadoCita | "",
): Promise<{ items: AppointmentViewClient[]; counts: StatusCounts }> {
  const range = dayRangeUtc(ymd);
  if (!range) return { items: [], counts: emptyCounts() };
  const cols = await collections();
  const docs = await cols.appointments
    .find({ fechaHora: { $gte: range.start, $lt: range.end } })
    .sort({ fechaHora: 1 })
    .toArray();
  const counts = emptyCounts();
  for (const d of docs) counts[d.estado] += 1;
  const filtered =
    estado && estado.length > 0 ? docs.filter((d) => d.estado === estado) : docs;
  const items: AppointmentViewClient[] = [];
  for (const d of filtered) {
    const view = await populateAppointment(d, cols);
    if (view) items.push(view);
  }
  return { items, counts };
}

export const getAppointmentsByOwnerId = cache(
  async (ownerId: string): Promise<AppointmentViewClient[]> => {
    const oid = parseObjectId(ownerId);
    if (!oid) return [];
    const cols = await collections();
    const docs = await cols.appointments
      .find({ ownerId: oid })
      .sort({ fechaHora: -1 })
      .toArray();
    const items: AppointmentViewClient[] = [];
    for (const d of docs) {
      const view = await populateAppointment(d, cols);
      if (view) items.push(view);
    }
    return items;
  },
);

export async function getAllAppointmentViews(): Promise<AppointmentViewClient[]> {
  const cols = await collections();
  const docs = await cols.appointments.find().sort({ fechaHora: 1 }).toArray();
  const items: AppointmentViewClient[] = [];
  for (const d of docs) {
    const view = await populateAppointment(d, cols);
    if (view) items.push(view);
  }
  return items;
}

export const getAppointmentViewById = cache(
  async (id: string): Promise<AppointmentViewClient | null> => {
    const oid = parseObjectId(id);
    if (!oid) return null;
    const cols = await collections();
    const doc = await cols.appointments.findOne({ _id: oid });
    if (!doc) return null;
    return populateAppointment(doc, cols);
  },
);

export async function getActiveAppointmentsForVetDay(
  vetId: ObjectId,
  ymd: string,
): Promise<Array<{ start: Date; end: Date }>> {
  const range = dayRangeUtc(ymd);
  if (!range) return [];
  const cols = await collections();
  const docs = await cols.appointments
    .find({
      vetId,
      estado: { $ne: "cancelada" },
      fechaHora: { $gte: range.start, $lt: range.end },
    })
    .toArray();
  const result: Array<{ start: Date; end: Date }> = [];
  for (const d of docs) {
    const service = await cols.services.findOne({ _id: d.serviceId });
    const dur = service?.duracionMin ?? 30;
    result.push({
      start: d.fechaHora,
      end: new Date(d.fechaHora.getTime() + dur * 60_000),
    });
  }
  return result;
}
