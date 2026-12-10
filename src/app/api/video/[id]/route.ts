import { NextResponse } from "next/server";
import { obtenerTrabajo } from "@/lib/video/trabajos";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const trabajo = await obtenerTrabajo((await params).id);
  if (!trabajo) return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });
  return NextResponse.json(trabajo);
}
