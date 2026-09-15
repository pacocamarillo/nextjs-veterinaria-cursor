import type { Especie, EstadoCita, Id, IdString } from "./shared";

export interface Appointment {
  _id: Id;
  ownerId: Id;
  petId: Id;
  vetId: Id;
  serviceId: Id;
  fechaHora: Date;
  motivo?: string;
  estado: EstadoCita;
  notas?: string;
  createdAt: Date;
}

export interface Slot {
  inicio: string;
  fin: string;
  disponible: boolean;
}

export interface AppointmentView {
  _id: Id;
  fechaHora: Date;
  motivo?: string;
  estado: EstadoCita;
  notas?: string;
  createdAt: Date;
  owner: { _id: Id; nombre: string; apellido: string };
  pet: { _id: Id; nombre: string; especie: Especie };
  vet: { _id: Id; nombre: string; especialidad: string };
  service: { _id: Id; nombre: string; duracionMin: number };
}

export interface AppointmentViewClient {
  _id: IdString;
  fechaHora: string;
  motivo?: string;
  estado: EstadoCita;
  notas?: string;
  createdAt: string;
  owner: { _id: IdString; nombre: string; apellido: string };
  pet: { _id: IdString; nombre: string; especie: Especie };
  vet: { _id: IdString; nombre: string; especialidad: string };
  service: { _id: IdString; nombre: string; duracionMin: number };
}

export type NewAppointmentInput = {
  ownerId: IdString;
  petId: IdString;
  vetId: IdString;
  serviceId: IdString;
  fechaHora: string;
  motivo?: string;
};
