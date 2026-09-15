import type { Id, IdString } from "./shared";

export interface Service {
  _id: Id;
  slug: string;
  nombre: string;
  descripcion: string;
  duracionMin: number;
  precio: number;
  activo?: boolean;
}

export interface ServiceClient {
  _id: IdString;
  slug: string;
  nombre: string;
  descripcion: string;
  duracionMin: number;
  precio: number;
  activo: boolean;
}
