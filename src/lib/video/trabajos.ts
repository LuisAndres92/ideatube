import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Idea, Parametros, TrabajoVideo } from "../types";
import { duracion } from "./exec";
import { generarGuionShort } from "./guion";
import { clipEscena, montarFinal, subtitulos } from "./montaje";
import { obtenerVisual, type Visual } from "./visuales";
import { generarVoz } from "./voz";

export const DIR_VIDEOS = path.join(process.cwd(), "videos");

interface Registro {
  trabajo: TrabajoVideo;
  visuales: Visual[];
}

const globalTrabajos = globalThis as unknown as { trabajosVideo?: Map<string, Registro> };
const registros = (globalTrabajos.trabajosVideo ??= new Map());

const dirDe = (id: string) => path.join(DIR_VIDEOS, id);

async function guardar(r: Registro) {
  await writeFile(path.join(dirDe(r.trabajo.id), "trabajo.json"), JSON.stringify(r));
}

async function cargar(id: string): Promise<Registro | undefined> {
  if (registros.has(id)) return registros.get(id);
  if (!/^[0-9a-f-]{36}$/.test(id)) return undefined;
  try {
    const r = JSON.parse(await readFile(path.join(dirDe(id), "trabajo.json"), "utf8")) as Registro;
    registros.set(id, r);
    return r;
  } catch {
    return undefined;
  }
}

export const obtenerTrabajo = async (id: string) => (await cargar(id))?.trabajo;

function fallar(t: TrabajoVideo, e: unknown) {
  t.estado = "error";
  t.error = e instanceof Error ? e.message : String(e);
  t.progreso = "Error";
  console.error(e);
}

export function crearTrabajo(p: Parametros, idea: Idea): TrabajoVideo {
  const trabajo: TrabajoVideo = { id: randomUUID(), estado: "en_cola", progreso: "En cola", version: 0 };
  const r: Registro = { trabajo, visuales: [] };
  registros.set(trabajo.id, r);
  procesar(r, p, idea).catch((e) => fallar(trabajo, e));
  return trabajo;
}

async function montar(r: Registro, soloEscena?: number) {
  const { trabajo: t, visuales } = r;
  const dir = dirDe(t.id);
  const escenas = t.escenas!;
  const clips = escenas.map((_, i) => path.join(dir, `clip${i}.mp4`));
  for (const [i, e] of escenas.entries()) {
    if (soloEscena !== undefined && i !== soloEscena) continue;
    await clipEscena(visuales[i], e.fin - e.inicio + (i === escenas.length - 1 ? 0.5 : 0), clips[i]);
  }
  const ass = path.join(dir, "subs.ass");
  await subtitulos(escenas, ass);
  await montarFinal(clips, path.join(dir, "voz.wav"), ass, dir);
  t.version++;
  t.estado = "listo";
  t.progreso = "¡Video listo!";
  await guardar(r);
}

async function procesar(r: Registro, p: Parametros, idea: Idea) {
  const t = r.trabajo;
  const dir = dirDe(t.id);
  await mkdir(dir, { recursive: true });

  t.estado = "guion";
  t.progreso = "Escribiendo el guion del Short";
  const guion = await generarGuionShort(p, idea);
  t.guion = guion;

  t.estado = "voz";
  t.progreso = "Generando la voz en off";
  const voz = await generarVoz(guion.escenas.map((e) => e.texto).join(" "), dir);
  const total = await duracion(voz);

  t.estado = "visuales";
  const usados = new Set<number>();
  for (const [i, e] of guion.escenas.entries()) {
    t.progreso = `Buscando visuales (${i + 1}/${guion.escenas.length})`;
    r.visuales.push(await obtenerVisual(i, e, dir, usados));
  }

  t.estado = "montaje";
  t.progreso = "Montando el video";
  const caracteres = guion.escenas.reduce((n, e) => n + e.texto.length, 0);
  let inicio = 0;
  t.escenas = guion.escenas.map((e) => {
    const fin = inicio + (total * e.texto.length) / caracteres;
    const escena = {
      texto: e.texto,
      inicio,
      fin,
      promptVideo: e.promptVideo || e.promptImagen,
      propia: false,
    };
    inicio = fin;
    return escena;
  });
  await montar(r);
}

export async function reemplazarEscena(id: string, indice: number, archivo: File): Promise<TrabajoVideo> {
  const r = await cargar(id);
  if (!r || r.trabajo.estado !== "listo") throw new Error("El video no está listo para editar.");
  const t = r.trabajo;
  if (!t.escenas?.[indice]) throw new Error("Escena no encontrada.");
  const esVideo = archivo.type.startsWith("video/");
  if (!esVideo && !archivo.type.startsWith("image/")) throw new Error("Sube un video o una imagen.");

  const extension = esVideo ? ".mp4" : ".img";
  const destino = path.join(dirDe(id), `propia${indice}-${t.version}${extension}`);
  await writeFile(destino, Buffer.from(await archivo.arrayBuffer()));
  r.visuales[indice] = { tipo: esVideo ? "video" : "imagen", archivo: destino, propio: true };
  t.escenas[indice].propia = true;

  t.estado = "montaje";
  t.progreso = `Reemplazando la escena ${indice + 1}`;
  montar(r, indice).catch((e) => fallar(t, e));
  return t;
}
