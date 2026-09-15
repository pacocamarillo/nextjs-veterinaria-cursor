import { config } from "dotenv";
import { MongoClient, ObjectId } from "mongodb";
import { DateTime } from "luxon";
import { ensureIndexes } from "../src/lib/indexes";
import type { Horarios } from "../src/lib/models/shared";

config({ path: ".env.local" });
config({ path: ".env" });

const TZ = "America/Montevideo";
const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017";

const weekdayHours = (): Horarios => ({
  lun: [
    { desde: "09:00", hasta: "13:00" },
    { desde: "15:00", hasta: "19:00" },
  ],
  mar: [
    { desde: "09:00", hasta: "13:00" },
    { desde: "15:00", hasta: "19:00" },
  ],
  mie: [
    { desde: "09:00", hasta: "13:00" },
    { desde: "15:00", hasta: "19:00" },
  ],
  jue: [
    { desde: "09:00", hasta: "13:00" },
    { desde: "15:00", hasta: "19:00" },
  ],
  vie: [
    { desde: "09:00", hasta: "13:00" },
    { desde: "15:00", hasta: "19:00" },
  ],
  sab: [{ desde: "09:00", hasta: "13:00" }],
});

function at(ymdOffset: number, hm: string): Date {
  const day = DateTime.now().setZone(TZ).plus({ days: ymdOffset }).toFormat("yyyy-LL-dd");
  return DateTime.fromFormat(`${day} ${hm}`, "yyyy-LL-dd HH:mm", { zone: TZ }).toUTC().toJSDate();
}

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db("vetlab");
  await db.dropDatabase();
  await ensureIndexes(db);

  const serviceIds = {
    consulta: new ObjectId(),
    vacunacion: new ObjectId(),
    control: new ObjectId(),
    peluqueria: new ObjectId(),
    cirugia: new ObjectId(),
  };
  await db.collection("services").insertMany([
    {
      _id: serviceIds.consulta,
      slug: "consulta-general",
      nombre: "Consulta general",
      descripcion: "Examen clínico de rutina",
      duracionMin: 30,
      precio: 1800,
      activo: true,
    },
    {
      _id: serviceIds.vacunacion,
      slug: "vacunacion",
      nombre: "Vacunación",
      descripcion: "Aplicación de vacunas según calendario",
      duracionMin: 20,
      precio: 1200,
      activo: true,
    },
    {
      _id: serviceIds.control,
      slug: "control",
      nombre: "Control post-operatorio",
      descripcion: "Seguimiento de herida y analgesia",
      duracionMin: 20,
      precio: 900,
      activo: true,
    },
    {
      _id: serviceIds.peluqueria,
      slug: "peluqueria",
      nombre: "Peluquería",
      descripcion: "Baño y corte",
      duracionMin: 60,
      precio: 1500,
      activo: true,
    },
    {
      _id: serviceIds.cirugia,
      slug: "cirugia-menor",
      nombre: "Cirugía menor",
      descripcion: "Procedimientos menores programados",
      duracionMin: 90,
      precio: 8500,
      activo: true,
    },
  ]);

  const vetIds = [new ObjectId(), new ObjectId(), new ObjectId()];
  await db.collection("vets").insertMany([
    {
      _id: vetIds[0],
      nombre: "Dra. Lucía Ferreira",
      especialidad: "Clínica de pequeños animales",
      bio: "Referente en medicina interna y geriatría felina.",
      horarios: weekdayHours(),
    },
    {
      _id: vetIds[1],
      nombre: "Dr. Martín Cabrera",
      especialidad: "Cirugía",
      bio: "Cirugía de tejidos blandos y traumatología.",
      horarios: weekdayHours(),
    },
    {
      _id: vetIds[2],
      nombre: "Dra. Sofía Almeida",
      especialidad: "Dermatología y peluquería médica",
      bio: "Piel, oídos y estética clínica.",
      horarios: {
        ...weekdayHours(),
        sab: [{ desde: "09:00", hasta: "14:00" }],
      },
    },
  ]);

  const owners = [
    { nombre: "Ana", apellido: "Pereira", email: "ana.pereira@example.com", telefono: "099111222", direccion: "Pocitos" },
    { nombre: "Luis", apellido: "Gómez", email: "luis.gomez@example.com", telefono: "098333444", direccion: "Centro" },
    { nombre: "Carla", apellido: "Sosa", email: "carla.sosa@example.com", telefono: "091555666", direccion: "Cordón" },
    { nombre: "Diego", apellido: "Ruiz", email: "diego.ruiz@example.com", telefono: "094777888", direccion: "Malvín" },
    { nombre: "Elena", apellido: "Vázquez", email: "elena.vazquez@example.com", telefono: "095999000", direccion: "Carrasco" },
    { nombre: "Pablo", apellido: "Núñez", email: "pablo.nunez@example.com", telefono: "092123123", direccion: "Unión" },
    { nombre: "Marina", apellido: "López", email: "marina.lopez@example.com", telefono: "093321321", direccion: "Buceo" },
  ].map((o) => ({ ...o, _id: new ObjectId(), createdAt: new Date() }));
  await db.collection("owners").insertMany(owners);

  const pets = [
    { owner: 0, nombre: "Luna", especie: "perro", raza: "Mestiza", pesoKg: 12 },
    { owner: 0, nombre: "Michi", especie: "gato", raza: "Siamés", pesoKg: 4.2 },
    { owner: 1, nombre: "Rocky", especie: "perro", raza: "Labrador", pesoKg: 28 },
    { owner: 2, nombre: "Coco", especie: "ave" },
    { owner: 3, nombre: "Nala", especie: "gato", pesoKg: 3.8 },
    { owner: 3, nombre: "Simba", especie: "gato", pesoKg: 5.1 },
    { owner: 4, nombre: "Toby", especie: "perro", raza: "Beagle", pesoKg: 11 },
    { owner: 5, nombre: "Kiwi", especie: "roedor" },
    { owner: 6, nombre: "Thor", especie: "perro", raza: "Pastor", pesoKg: 32 },
  ].map((p) => ({
    _id: new ObjectId(),
    ownerId: owners[p.owner]._id,
    nombre: p.nombre,
    especie: p.especie,
    raza: "raza" in p ? p.raza : undefined,
    pesoKg: "pesoKg" in p ? p.pesoKg : undefined,
  }));
  await db.collection("pets").insertMany(pets);

  const estados = ["pendiente", "confirmada", "completada", "cancelada"] as const;
  const appointments = [];
  const slotsToday = ["09:00", "09:30", "10:00", "10:30", "11:00", "15:00", "15:30", "16:00"];
  for (let i = 0; i < 8; i++) {
    appointments.push({
      ownerId: pets[i % pets.length].ownerId,
      petId: pets[i % pets.length]._id,
      vetId: vetIds[i % 3],
      serviceId: i % 2 === 0 ? serviceIds.consulta : serviceIds.vacunacion,
      fechaHora: at(0, slotsToday[i]!),
      estado: i < 3 ? "pendiente" : i < 6 ? "confirmada" : "completada",
      motivo: "Control de rutina",
    });
  }
  for (let i = 0; i < 14; i++) {
    const day = i < 7 ? -(i + 1) : i - 6;
    appointments.push({
      ownerId: pets[i % pets.length].ownerId,
      petId: pets[i % pets.length]._id,
      vetId: vetIds[i % 3],
      serviceId: Object.values(serviceIds)[i % 5],
      fechaHora: at(day, i % 2 === 0 ? "11:00" : "16:00"),
      estado: estados[i % 4],
      motivo: i % 3 === 0 ? "Vacunas" : undefined,
    });
  }
  await db.collection("appointments").insertMany(
    appointments.map((a) => ({ ...a, _id: new ObjectId(), createdAt: new Date() })),
  );

  console.log(
    `Seed OK: ${owners.length} owners, ${pets.length} pets, ${vetIds.length} vets, 5 services, ${appointments.length} appointments`,
  );
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
