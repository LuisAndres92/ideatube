import { NextResponse } from "next/server";
import { reemplazarEscena } from "@/lib/video/trabajos";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await params;
  const archivo = (await req.formData()).get("archivo");
  if (!(archivo instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo." }, { status: 400 });
  }
  try {
    return NextResponse.json(await reemplazarEscena(id, Number(n), archivo));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error inesperado" }, { status: 400 });
  }
}
