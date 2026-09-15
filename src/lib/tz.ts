import { DateTime } from "luxon";
import type { DiaSemana } from "./models/shared";

export const CLINIC_TZ = "America/Montevideo";

const WEEKDAY_TO_DIA: DiaSemana[] = [
  "lun",
  "mar",
  "mie",
  "jue",
  "vie",
  "sab",
  "dom",
];

export function todayYmd(): string {
  return DateTime.now().setZone(CLINIC_TZ).toFormat("yyyy-LL-dd");
}

export function parseYmd(ymd: string): DateTime | null {
  const dt = DateTime.fromFormat(ymd, "yyyy-LL-dd", { zone: CLINIC_TZ });
  return dt.isValid ? dt.startOf("day") : null;
}

export function diaSemanaFromYmd(ymd: string): DiaSemana | null {
  const dt = parseYmd(ymd);
  if (!dt) return null;
  const weekday = dt.weekday; // 1 = Monday
  return WEEKDAY_TO_DIA[weekday - 1] ?? null;
}

export function localWallToUtc(ymd: string, hhmm: string): Date | null {
  const dt = DateTime.fromFormat(`${ymd} ${hhmm}`, "yyyy-LL-dd HH:mm", {
    zone: CLINIC_TZ,
  });
  return dt.isValid ? dt.toUTC().toJSDate() : null;
}

export function utcToLocalDateTime(date: Date): DateTime {
  return DateTime.fromJSDate(date, { zone: "utc" }).setZone(CLINIC_TZ);
}

export function dayRangeUtc(ymd: string): { start: Date; end: Date } | null {
  const start = parseYmd(ymd);
  if (!start) return null;
  return {
    start: start.toUTC().toJSDate(),
    end: start.plus({ days: 1 }).toUTC().toJSDate(),
  };
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function intervalsOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function formatHm(date: Date): string {
  return utcToLocalDateTime(date).toFormat("HH:mm");
}

export function formatDateTime(date: Date): string {
  return utcToLocalDateTime(date).toFormat("dd/LL HH:mm");
}

export function isPastSlot(start: Date): boolean {
  return start.getTime() < Date.now();
}
