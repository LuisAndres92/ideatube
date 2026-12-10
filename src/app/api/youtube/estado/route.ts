import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_TOKEN, canalConectado, descifrar, tokenDeAcceso, youtubeConfigurado } from "@/lib/youtube";

export async function GET() {
  if (!youtubeConfigurado()) return NextResponse.json({ configurado: false, canal: null });
  const refresh = descifrar((await cookies()).get(COOKIE_TOKEN)?.value);
  if (!refresh) return NextResponse.json({ configurado: true, canal: null });
  try {
    return NextResponse.json({ configurado: true, canal: await canalConectado(await tokenDeAcceso(refresh)) });
  } catch (e) {
    return NextResponse.json({ configurado: true, canal: null, error: e instanceof Error ? e.message : "Error inesperado" });
  }
}
