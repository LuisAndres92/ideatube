import { mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Idea, Parametros, TrabajoVideo } from "../types";
import { duracion } from "./exec";
import { generarGuionShort } from "./guion";
import { clipEscena, montarFinal, subtitulos } from "./montaje";
import { obtenerVisual } from "./visuales";
import { generarVoz } from "./voz";

export const DIR_VIDEOS = path.join(process.cwd(), "videos");

const globalTrabajos = globalThis as unknown as { trabajosVideo?: Map<string, TrabajoVideo> };
const trabajos = (globalTrabajos.trabajosVideo ??= new Map());

export const obtenerTrabajo = (id: string) => trabajos.get(id);

export function crearTrabajo(p: Parametros, idea: Idea): TrabajoVideo {
  const trabajo: TrabajoVideo = { id: randomUUID(), estado: "en_cola", progreso: "En cola" };
  trabajos.set(trabajo.id, trabajo);
  procesar(trabajo, p, idea).catch((e) => {
    trabajo.estado = "error";
    trabajo.error = e instanceof Error ? e.message : String(e);
    trabajo.progreso = "Error";
    console.error(e);
  });
  return trabajo;
}

async function procesar(t: TrabajoVideo, p: Parametros, idea: Idea) {
  const dir = path.join(DIR_VIDEOS, t.id);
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
  const visuales = [];
  for (const [i, e] of guion.escenas.entries()) {
    t.progreso = `Buscando visuales (${i + 1}/${guion.escenas.length})`;
    visuales.push(await obtenerVisual(i, e, dir, usados));
  }

  t.estado = "montaje";
  t.progreso = "Montando el video";
  const caracteres = guion.escenas.reduce((n, e) => n + e.texto.length, 0);
  let inicio = 0;
  const tiempos = guion.escenas.map((e) => {
    const fin = inicio + (total * e.texto.length) / caracteres;
    const r = { texto: e.texto, inicio, fin };
    inicio = fin;
    return r;
  });
  const clips: string[] = [];
  for (const [i, v] of visuales.entries()) {
    const clip = path.join(dir, `clip${i}.mp4`);
    await clipEscena(v, tiempos[i].fin - tiempos[i].inicio + (i === visuales.length - 1 ? 0.5 : 0), clip);
    clips.push(clip);
  }
  const ass = path.join(dir, "subs.ass");
  await subtitulos(tiempos, ass);
  await montarFinal(clips, voz, ass, dir);

  t.estado = "listo";
  t.progreso = "¡Video listo!";
}
