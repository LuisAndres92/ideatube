import { NextResponse } from "next/server";
import { generarGuion, generarIdeas, modoDemo } from "@/lib/ia";
import type { Respuesta, Solicitud } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as Solicitud;
  if (!body?.parametros?.tema?.trim()) {
    return NextResponse.json({ error: "Escribe un tema o nicho." }, { status: 400 });
  }
  try {
    const demo = modoDemo();
    const respuesta: Respuesta =
      body.tipo === "guion"
        ? { tipo: "guion", guion: await generarGuion(body.parametros, body.idea), demo }
        : { tipo: "ideas", ideas: await generarIdeas(body.parametros), demo };
    return NextResponse.json(respuesta);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Error inesperado" },
      { status: 500 },
    );
  }
}
