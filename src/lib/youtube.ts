import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DIR_VIDEOS } from "./video/trabajos";

export const COOKIE_TOKEN = "yt_token";
export const COOKIE_ESTADO = "yt_estado";
const SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"];

export const youtubeConfigurado = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export function urlRedireccion(req: Request) {
  if (process.env.YOUTUBE_REDIRECT_URI) return process.env.YOUTUBE_REDIRECT_URI;
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? url.host;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0] ?? url.protocol.replace(":", "");
  return `${proto}://${host}/api/youtube/callback`;
}

export function urlAutorizacion(req: Request, estado: string) {
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: urlRedireccion(req),
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "select_account consent",
    include_granted_scopes: "true",
    state: estado,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

const clave = () => createHash("sha256").update(`ideatube:${process.env.GOOGLE_CLIENT_SECRET}`).digest();

export function cifrar(texto: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", clave(), iv);
  const datos = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), datos]).toString("base64url");
}

export function descifrar(valor: string | undefined): string | null {
  if (!valor) return null;
  try {
    const b = Buffer.from(valor, "base64url");
    const d = createDecipheriv("aes-256-gcm", clave(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

async function pedirToken(params: Record<string, string>) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      ...params,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Google rechazó la autorización: ${data.error_description ?? data.error ?? res.status}`);
  return data as { access_token: string; refresh_token?: string };
}

export const canjearCodigo = (req: Request, code: string) =>
  pedirToken({ code, grant_type: "authorization_code", redirect_uri: urlRedireccion(req) });

export const tokenDeAcceso = async (refreshToken: string) =>
  (await pedirToken({ refresh_token: refreshToken, grant_type: "refresh_token" })).access_token;

export async function canalConectado(accessToken: string) {
  const res = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? `YouTube respondió ${res.status}`);
  const c = data.items?.[0];
  return c ? { id: c.id as string, titulo: c.snippet.title as string, miniatura: c.snippet.thumbnails?.default?.url as string } : null;
}

export type Privacidad = "private" | "unlisted" | "public";

export interface DatosSubida {
  id: string;
  titulo: string;
  descripcion: string;
  etiquetas: string[];
  privacidad: Privacidad;
  publicarEn?: string;
  sintetico: boolean;
}

export async function subirVideo(accessToken: string, d: DatosSubida) {
  const video = await readFile(path.join(DIR_VIDEOS, d.id, "final.mp4"));
  const status: Record<string, unknown> = {
    privacyStatus: d.publicarEn ? "private" : d.privacidad,
    selfDeclaredMadeForKids: false,
    containsSyntheticMedia: d.sintetico,
  };
  if (d.publicarEn) status.publishAt = new Date(d.publicarEn).toISOString();
  const metadatos = {
    snippet: {
      title: d.titulo.replace(/[<>]/g, "").slice(0, 100),
      description: d.descripcion.replace(/[<>]/g, "").slice(0, 4900),
      tags: d.etiquetas.map((e) => e.replace(/^#/, "")).filter(Boolean).slice(0, 15),
      categoryId: "22",
      defaultLanguage: "es",
      defaultAudioLanguage: "es",
    },
    status,
  };
  const inicio = await fetch(
    "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": "video/mp4",
        "X-Upload-Content-Length": String(video.length),
      },
      body: JSON.stringify(metadatos),
    },
  );
  const destino = inicio.headers.get("location");
  if (!inicio.ok || !destino) {
    const e = await inicio.json().catch(() => ({}));
    throw new Error(e.error?.message ?? `YouTube respondió ${inicio.status}`);
  }
  const res = await fetch(destino, { method: "PUT", headers: { "Content-Type": "video/mp4" }, body: video });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? `YouTube respondió ${res.status}`);
  return { videoId: data.id as string, privacidad: data.status?.privacyStatus as string, url: `https://youtube.com/shorts/${data.id}` };
}
