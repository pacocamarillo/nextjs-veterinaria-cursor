import "server-only";

import { cache } from "react";
import type { Service, ServiceClient } from "../models/service";
import { getDb } from "../db";
import { parseObjectId, toIdString } from "../ids";

function toClient(doc: Service): ServiceClient {
  return {
    _id: toIdString(doc._id),
    slug: doc.slug,
    nombre: doc.nombre,
    descripcion: doc.descripcion,
    duracionMin: doc.duracionMin,
    precio: doc.precio,
    activo: doc.activo !== false,
  };
}

export const getServices = cache(async (): Promise<ServiceClient[]> => {
  const db = await getDb();
  const docs = await db.collection<Service>("services").find().sort({ nombre: 1 }).toArray();
  return docs.map(toClient);
});

export const getActiveServices = cache(async (): Promise<ServiceClient[]> => {
  const all = await getServices();
  return all.filter((s) => s.activo);
});

export const getServiceById = cache(async (id: string): Promise<ServiceClient | null> => {
  const oid = parseObjectId(id);
  if (!oid) return null;
  const db = await getDb();
  const doc = await db.collection<Service>("services").findOne({ _id: oid });
  return doc ? toClient(doc) : null;
});
