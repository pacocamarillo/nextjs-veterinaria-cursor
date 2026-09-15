import "server-only";

import { cache } from "react";
import type { Pet, PetClient } from "../models/pet";
import { getDb } from "../db";
import { parseObjectId, toIdString } from "../ids";

function toClient(doc: Pet): PetClient {
  return {
    _id: toIdString(doc._id),
    ownerId: toIdString(doc.ownerId),
    nombre: doc.nombre,
    especie: doc.especie,
    raza: doc.raza,
    fechaNacimiento: doc.fechaNacimiento?.toISOString(),
    pesoKg: doc.pesoKg,
    notas: doc.notas,
  };
}

export const getPetsByOwnerId = cache(async (ownerId: string): Promise<PetClient[]> => {
  const oid = parseObjectId(ownerId);
  if (!oid) return [];
  const db = await getDb();
  const docs = await db.collection<Pet>("pets").find({ ownerId: oid }).sort({ nombre: 1 }).toArray();
  return docs.map(toClient);
});

export async function getPetById(id: string): Promise<Pet | null> {
  const oid = parseObjectId(id);
  if (!oid) return null;
  const db = await getDb();
  return db.collection<Pet>("pets").findOne({ _id: oid });
}
