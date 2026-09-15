import type { Horarios, Id, IdString } from "./shared";

export interface Vet {
  _id: Id;
  nombre: string;
  especialidad: string;
  bio?: string;
  fotoUrl?: string;
  horarios: Horarios;
}

export interface VetClient {
  _id: IdString;
  nombre: string;
  especialidad: string;
  bio?: string;
  fotoUrl?: string;
  horarios: Horarios;
}
