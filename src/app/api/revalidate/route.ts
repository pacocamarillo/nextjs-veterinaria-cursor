import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (secret) {
    const header = req.headers.get("x-revalidate-secret");
    if (header !== secret) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
  }
  let body: { tag?: string; path?: string } = {};
  try {
    body = (await req.json()) as { tag?: string; path?: string };
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const tag = body.tag ?? "vets";
  const path = body.path ?? "/veterinarios";
  try {
    revalidateTag(tag, "max");
    revalidatePath(path);
    return NextResponse.json({
      revalidated: true,
      tag,
      path,
      now: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Fallo de revalidación" }, { status: 500 });
  }
}
