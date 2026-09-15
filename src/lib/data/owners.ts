import "server-only";

import { cache } from "react";
import type { Owner, OwnerClient } from "../models/owner";
import { getDb } from "../db";
import { escapeRegex, parseObjectId, toIdString } from "../ids";

const PAGE_SIZE = 10;

function toClient(doc: Owner): OwnerClient {
  return {
    _id: toIdString(doc._id),
    nombre: doc.nombre,
    apellido: doc.apellido,
    email: doc.email,
    telefono: doc.telefono,
    direccion: doc.direccion,
    createdAt: doc.createdAt.toISOString(),
  };
}

export const getOwners = cache(async (): Promise<OwnerClient[]> => {
  const db = await getDb();
  const docs = await db
    .collection<Owner>("owners")
    .find()
    .sort({ apellido: 1, nombre: 1 })
    .toArray();
  return docs.map(toClient);
});

export const getOwnerById = cache(async (id: string): Promise<OwnerClient | null> => {
  const oid = parseObjectId(id);
  if (!oid) return null;
  const db = await getDb();
  const doc = await db.collection<Owner>("owners").findOne({ _id: oid });
  return doc ? toClient(doc) : null;
});

export const searchOwners = cache(
  async (
    q: string,
    page: number,
  ): Promise<{ items: OwnerClient[]; total: number; page: number; pageSize: number }> => {
    const db = await getDb();
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const col = db.collection<Owner>("owners");
    const filter = q.trim()
      ? {
          $or: [
            { nombre: { $regex: escapeRegex(q.trim()), $options: "i" } },
            { apellido: { $regex: escapeRegex(q.trim()), $options: "i" } },
            { email: { $regex: escapeRegex(q.trim()), $options: "i" } },
            { telefono: { $regex: escapeRegex(q.trim()), $options: "i" } },
          ],
        }
      : {};
    const total = await col.countDocuments(filter);
    const docs = await col
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .toArray();
    return { items: docs.map(toClient), total, page: safePage, pageSize: PAGE_SIZE };
  },
);
