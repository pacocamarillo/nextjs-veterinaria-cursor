import type { ObjectId } from "mongodb";

/** En DB: ObjectId. Serializado (cliente / JSON): string. */
export type Id = ObjectId;
export type IdString = string;

export type Especie =
  | "perro"
  | "gato"
  | "ave"
  | "roedor"
  | "reptil"
  | "otro";

export const ESPECIES: Especie[] = [
  "perro",
  "gato",
  "ave",
  "roedor",
  "reptil",
  "otro",
];

export type EstadoCita =
  | "pendiente"
  | "confirmada"
  | "completada"
  | "cancelada";

export const ESTADOS_CITA: EstadoCita[] = [
  "pendiente",
  "confirmada",
  "completada",
  "cancelada",
];

export type DiaSemana = "lun" | "mar" | "mie" | "jue" | "vie" | "sab" | "dom";

export const DIAS_SEMANA: DiaSemana[] = [
  "lun",
  "mar",
  "mie",
  "jue",
  "vie",
  "sab",
  "dom",
];

export interface FranjaHoraria {
  desde: string;
  hasta: string;
}

export type Horarios = Partial<Record<DiaSemana, FranjaHoraria[]>>;

export type ActionResult =
  | { ok: true; id?: string; estado?: EstadoCita }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
