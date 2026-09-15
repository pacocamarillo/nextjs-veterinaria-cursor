import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Vet, VetClient } from "../models/vet";
import { getDb } from "../db";
import { parseObjectId, toIdString } from "../ids";

function toClient(doc: Vet): VetClient {
  return {
    _id: toIdString(doc._id),
    nombre: doc.nombre,
    especialidad: doc.especialidad,
    bio: doc.bio,
    fotoUrl: doc.fotoUrl,
    horarios: doc.horarios,
  };
}

async function loadVets(): Promise<VetClient[]> {
  const db = await getDb();
  const docs = await db.collection<Vet>("vets").find().sort({ nombre: 1 }).toArray();
  return docs.map(toClient);
}

export const getVets = cache(loadVets);

export const getVetsForDirectory = unstable_cache(loadVets, ["vets-directory"], {
  revalidate: 3600,
  tags: ["vets"],
});

export const getVetById = cache(async (id: string): Promise<VetClient | null> => {
  const oid = parseObjectId(id);
  if (!oid) return null;
  const db = await getDb();
  const doc = await db.collection<Vet>("vets").findOne({ _id: oid });
  return doc ? toClient(doc) : null;
});
