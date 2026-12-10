import { cookies } from "next/headers";
import { COOKIE_ESTADO, COOKIE_TOKEN, canjearCodigo, cifrar } from "@/lib/youtube";

const pagina = (mensaje: string, cerrar: boolean) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><title>IdeaTube</title><body style="font-family:sans-serif;background:#09090b;color:#f4f4f5;display:grid;place-items:center;height:100vh;margin:0"><p>${mensaje}</p>${cerrar ? "<script>setTimeout(()=>window.close(),1500)</script>" : ""}</body>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

export async function GET(req: Request) {
  const url = new URL(req.url);
  const jar = await cookies();
  const estado = jar.get(COOKIE_ESTADO)?.value;
  jar.delete(COOKIE_ESTADO);
  if (url.searchParams.get("error")) return pagina("No se autorizó el acceso a YouTube. Puedes cerrar esta pestaña.", false);
  const code = url.searchParams.get("code");
  if (!code || !estado || url.searchParams.get("state") !== estado) return pagina("La solicitud expiró. Vuelve a IdeaTube e inténtalo de nuevo.", false);
  try {
    const t = await canjearCodigo(req, code);
    if (!t.refresh_token) return pagina("Google no entregó permiso permanente. Vuelve a IdeaTube y conecta de nuevo.", false);
    jar.set(COOKIE_TOKEN, cifrar(t.refresh_token), { httpOnly: true, secure: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365, path: "/" });
    return pagina("¡Canal conectado! Vuelve a IdeaTube.", true);
  } catch (e) {
    return pagina(e instanceof Error ? e.message : "Error inesperado", false);
  }
}
