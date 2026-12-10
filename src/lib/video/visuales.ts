import path from "node:path";
import { writeFile } from "node:fs/promises";
import { descargar, ejecutar } from "./exec";

export type Visual = { tipo: "video" | "imagen"; archivo: string; propio?: boolean };

interface ArchivoPexels { link: string; width: number; height: number; file_type: string }
interface VideoPexels { id: number; duration: number; video_files: ArchivoPexels[] }

async function buscarPexels(consulta: string, usados: Set<number>): Promise<ArchivoPexels | null> {
  const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(consulta)}&orientation=portrait&per_page=10&size=medium`;
  const res = await fetch(url, { headers: { Authorization: process.env.PEXELS_API_KEY ?? "" } });
  if (!res.ok) return null;
  const { videos } = (await res.json()) as { videos: VideoPexels[] };
  for (const v of videos ?? []) {
    if (usados.has(v.id)) continue;
    const archivo = v.video_files
      .filter((f) => f.file_type === "video/mp4" && f.height >= f.width && f.height >= 1280)
      .sort((a, b) => Math.abs(a.height - 1920) - Math.abs(b.height - 1920))[0];
    if (archivo) {
      usados.add(v.id);
      return archivo;
    }
  }
  return null;
}

interface ArchivoPixabay { url: string; width: number; height: number; size: number }
interface VideoPixabay { id: number; videos: Record<"large" | "medium" | "small" | "tiny", ArchivoPixabay> }

async function buscarPixabay(consulta: string, usados: Set<number>): Promise<string | null> {
  const url = `https://pixabay.com/api/videos/?key=${process.env.PIXABAY_API_KEY}&q=${encodeURIComponent(consulta)}&per_page=10&safesearch=true&video_type=film`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const { hits } = (await res.json()) as { hits: VideoPixabay[] };
  for (const v of hits ?? []) {
    if (usados.has(v.id)) continue;
    const archivo = [v.videos.large, v.videos.medium].find((f) => f?.url && Math.min(f.width, f.height) >= 720);
    if (archivo) {
      usados.add(v.id);
      return archivo.url;
    }
  }
  return null;
}

export async function obtenerVisual(
  i: number,
  escena: { busqueda: string; promptImagen: string },
  dir: string,
  usados: Set<number>,
): Promise<Visual> {
  if (process.env.PEXELS_API_KEY) {
    const consultas = [escena.busqueda, escena.busqueda.split(" ").slice(0, 2).join(" ")];
    for (const c of consultas) {
      const archivo = await buscarPexels(c, usados);
      if (archivo) {
        const destino = path.join(dir, `escena${i}.mp4`);
        await descargar(archivo.link, destino);
        return recordar(dir, { tipo: "video", archivo: destino });
      }
    }
  }
  if (process.env.PIXABAY_API_KEY) {
    const consultas = [escena.busqueda, escena.busqueda.split(" ").slice(0, 2).join(" ")];
    for (const c of consultas) {
      const url = await buscarPixabay(c, usados);
      if (url) {
        const destino = path.join(dir, `escena${i}.mp4`);
        await descargar(url, destino);
        return recordar(dir, { tipo: "video", archivo: destino });
      }
    }
  }
  const destino = path.join(dir, `escena${i}.jpg`);
  if (await imagenPollinations(escena.promptImagen, i, destino)) return recordar(dir, { tipo: "imagen", archivo: destino });
  const anterior = ultimoVisual.get(dir);
  if (anterior) return anterior;
  await ejecutar("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "lavfi", "-i", "gradients=s=1080x1920:c0=0x1e1b4b:c1=0xb91c1c:duration=1",
    "-frames:v", "1", destino,
  ]);
  return { tipo: "imagen", archivo: destino };
}

const ultimoVisual = new Map<string, Visual>();

function recordar(dir: string, v: Visual) {
  ultimoVisual.set(dir, v);
  return v;
}

async function imagenPollinations(promptImagen: string, i: number, destino: string): Promise<boolean> {
  const prompt = encodeURIComponent(`${promptImagen}, vertical, photorealistic, no text`);
  const url = `https://image.pollinations.ai/prompt/${prompt}?width=1080&height=1920&nologo=true&seed=${(Date.now() % 100000) + i}`;
  for (let intento = 0; intento < 3; intento++) {
    const res = await fetch(url);
    if (res.ok && res.headers.get("content-type")?.startsWith("image/")) {
      await writeFile(destino, Buffer.from(await res.arrayBuffer()));
      return true;
    }
    if (res.status !== 402 && res.status !== 429) return false;
    const espera = Number((await res.text()).match(/Retry after (\d+)s/)?.[1] ?? 45);
    await new Promise((r) => setTimeout(r, Math.min(espera + 2, 60) * 1000));
  }
  return false;
}
