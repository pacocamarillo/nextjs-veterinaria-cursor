import { NextRequest, NextResponse } from "next/server";
import { getVetById } from "@/lib/data/vets";
import { getAvailability } from "@/lib/data/availability";
import { parseObjectId } from "@/lib/ids";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const vetId = req.nextUrl.searchParams.get("vetId") ?? "";
  const date = req.nextUrl.searchParams.get("date") ?? "";
  if (!parseObjectId(vetId) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "vetId o date inválidos" }, { status: 400 });
  }
  try {
    const vet = await getVetById(vetId);
    if (!vet) return NextResponse.json({ error: "Veterinario no encontrado" }, { status: 404 });
    const slots = await getAvailability(vetId, date);
    return NextResponse.json(
      { vetId, date, slots },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
