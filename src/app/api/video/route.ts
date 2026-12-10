import { NextResponse } from "next/server";
import { crearTrabajo } from "@/lib/video/trabajos";
import type { Idea, Parametros } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { parametros, idea } = (await req.json()) as { parametros: Parametros; idea: Idea };
  if (!parametros?.tema?.trim() || !idea?.titulo) {
    return NextResponse.json({ error: "Faltan el tema o la idea." }, { status: 400 });
  }
  return NextResponse.json(crearTrabajo(parametros, idea));
}
