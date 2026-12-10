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
  const { writeFile } = await import("node:fs/promises");
  await writeFile(destino, Buffer.from(await res.arrayBuffer()));
}
