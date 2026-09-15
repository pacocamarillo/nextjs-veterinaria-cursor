import type { Db, IndexDescription } from "mongodb";

async function createSafe(db: Db, collection: string, indexes: IndexDescription[]) {
  try {
    await db.collection(collection).createIndexes(indexes);
  } catch (err: unknown) {
    const code = typeof err === "object" && err && "code" in err ? (err as { code: number }).code : 0;
    if (code !== 85 && code !== 86) throw err;
  }
}

export async function ensureIndexes(db: Db): Promise<void> {
  await createSafe(db, "owners", [
    { key: { email: 1 }, unique: true, name: "owners_email_unique" },
    {
      key: { nombre: "text", apellido: "text", email: "text", telefono: "text" },
      name: "owners_text",
      default_language: "spanish",
    },
  ]);
  await createSafe(db, "pets", [{ key: { ownerId: 1 }, name: "pets_ownerId" }]);
  await createSafe(db, "services", [
    { key: { slug: 1 }, unique: true, name: "services_slug_unique" },
  ]);
  await createSafe(db, "appointments", [
    { key: { vetId: 1, fechaHora: 1 }, name: "appointments_vet_fecha" },
    { key: { fechaHora: 1 }, name: "appointments_fecha" },
    { key: { ownerId: 1 }, name: "appointments_owner" },
  ]);
}
