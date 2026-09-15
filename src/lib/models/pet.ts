import type { Especie, Id, IdString } from "./shared";

export interface Pet {
  _id: Id;
  ownerId: Id;
  nombre: string;
  especie: Especie;
  raza?: string;
  fechaNacimiento?: Date;
  pesoKg?: number;
  notas?: string;
}

export interface PetClient {
  _id: IdString;
  ownerId: IdString;
  nombre: string;
  especie: Especie;
  raza?: string;
  fechaNacimiento?: string;
  pesoKg?: number;
  notas?: string;
}
