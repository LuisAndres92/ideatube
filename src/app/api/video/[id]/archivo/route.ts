import { readFile } from "node:fs/promises";
import path from "node:path";
import { DIR_VIDEOS, obtenerTrabajo } from "@/lib/video/trabajos";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if ((await obtenerTrabajo(id))?.estado !== "listo") return new Response("No disponible", { status: 404 });
  const archivo = await readFile(path.join(DIR_VIDEOS, id, "final.mp4"));
  return new Response(archivo, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Disposition": `inline; filename="short-${id.slice(0, 8)}.mp4"`,
    },
  });
}
