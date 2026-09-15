import { ObjectId } from "mongodb";
import type { Id, IdString } from "./models/shared";

export function toIdString(id: Id | IdString): IdString {
  return typeof id === "string" ? id : id.toHexString();
}

export function parseObjectId(value: string): ObjectId | null {
  if (!ObjectId.isValid(value)) return null;
  return new ObjectId(value);
}

export function escapeRegex(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
