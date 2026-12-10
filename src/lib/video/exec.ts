import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { spawn } from "node:child_process";

export function ejecutar(cmd: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args);
    let salida = "";
    let errores = "";
    proc.stdout.on("data", (d) => (salida += d));
    proc.stderr.on("data", (d) => (errores += d));
    proc.on("error", reject);
    proc.on("close", (code) =>
      code === 0 ? resolve(salida) : reject(new Error(`${cmd} falló (${code}): ${errores.slice(-500)}`)),
    );
  });
}

export async function duracion(archivo: string): Promise<number> {
  const s = await ejecutar("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", archivo,
  ]);
  return parseFloat(s.trim());
}

export async function descargar(url: string, destino: string, headers?: Record<string, string>) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Descarga fallida (${res.status})`);
  if (!res.body) throw new Error("Descarga vacía");
  await pipeline(Readable.fromWeb(res.body as WebReadableStream), createWriteStream(destino));
}
