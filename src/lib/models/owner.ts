import type { Id, IdString } from "./shared";

export interface Owner {
  _id: Id;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  direccion?: string;
  createdAt: Date;
}

export interface OwnerClient {
  _id: IdString;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  direccion?: string;
  createdAt: string;
}
