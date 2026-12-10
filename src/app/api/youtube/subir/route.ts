import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { obtenerTrabajo } from "@/lib/video/trabajos";
import { COOKIE_TOKEN, descifrar, subirVideo, tokenDeAcceso, type DatosSubida } from "@/lib/youtube";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request) {
  const d = (await req.json()) as DatosSubida;
  const refresh = descifrar((await cookies()).get(COOKIE_TOKEN)?.value);
  if (!refresh) return NextResponse.json({ error: "Conecta tu canal de YouTube primero." }, { status: 401 });
  if ((await obtenerTrabajo(d.id))?.estado !== "listo") return NextResponse.json({ error: "El video ya no está disponible. Créalo de nuevo." }, { status: 404 });
  if (!d.titulo?.trim()) return NextResponse.json({ error: "Escribe un título." }, { status: 400 });
  try {
    return NextResponse.json(await subirVideo(await tokenDeAcceso(refresh), d));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error inesperado" }, { status: 500 });
  }
}
