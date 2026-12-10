import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { COOKIE_ESTADO, urlAutorizacion, youtubeConfigurado } from "@/lib/youtube";

export async function GET(req: Request) {
  if (!youtubeConfigurado()) return new Response("Falta configurar GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET.", { status: 500 });
  const estado = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(urlAutorizacion(req, estado));
  res.cookies.set(COOKIE_ESTADO, estado, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/" });
  return res;
}
