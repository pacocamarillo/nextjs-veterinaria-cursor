import "server-only";

import type { Slot } from "../models/appointment";
import { parseObjectId } from "../ids";
import { getVetById } from "./vets";
import { getActiveAppointmentsForVetDay } from "./appointments";
import { diaSemanaFromYmd, intervalsOverlap, localWallToUtc } from "../tz";

const SLOT_MIN = 30;

function hmToMinutes(hm: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(hm);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function minutesToHm(total: number): string {
  const h = Math.floor(total / 60);
  const min = total % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export async function getAvailability(vetId: string, date: string): Promise<Slot[]> {
  const oid = parseObjectId(vetId);
  const dia = diaSemanaFromYmd(date);
  if (!oid || !dia) return [];
  const vet = await getVetById(vetId);
  if (!vet) return [];
  const franjas = vet.horarios[dia] ?? [];
  if (franjas.length === 0) return [];
  const occupied = await getActiveAppointmentsForVetDay(oid, date);
  const slots: Slot[] = [];
  for (const franja of franjas) {
    const from = hmToMinutes(franja.desde);
    const to = hmToMinutes(franja.hasta);
    if (from === null || to === null || from >= to) continue;
    for (let t = from; t + SLOT_MIN <= to; t += SLOT_MIN) {
      const startHm = minutesToHm(t);
      const endHm = minutesToHm(t + SLOT_MIN);
      const start = localWallToUtc(date, startHm);
      const end = localWallToUtc(date, endHm);
      if (!start || !end) continue;
      const disponible = !occupied.some((o) =>
        intervalsOverlap(start, end, o.start, o.end),
      );
      slots.push({
        inicio: start.toISOString(),
        fin: end.toISOString(),
        disponible,
      });
    }
  }
  return slots;
}

export { SLOT_MIN };
