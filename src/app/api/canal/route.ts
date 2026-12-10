import { NextResponse } from "next/server";
import { generarPlanCanal } from "@/lib/canal";
import type { ParametrosCanal } from "@/lib/types";

export async function POST(req: Request) {
  const p = (await req.json()) as ParametrosCanal;
  if (!p?.nicho?.trim()) return NextResponse.json({ error: "Escribe el nicho del canal." }, { status: 400 });
  try {
    return NextResponse.json(await generarPlanCanal(p));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error inesperado" }, { status: 500 });
  }
}
