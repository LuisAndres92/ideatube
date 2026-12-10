import { writeFile } from "node:fs/promises";
import path from "node:path";
import { ejecutar } from "./exec";
import type { Visual } from "./visuales";

const FPS = 30;
const CODEC = ["-threads", "1", "-c:v", "libx264", "-preset", "veryfast", "-rc-lookahead", "10", "-crf", "21", "-pix_fmt", "yuv420p", "-r", String(FPS)];

const ENCAJAR =
  "split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:5[fondo];" +
  "[b]scale=1080:1920:force_original_aspect_ratio=decrease[frente];[fondo][frente]overlay=(W-w)/2:(H-h)/2,setsar=1";
const RECORTAR = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1";

async function esHorizontal(archivo: string) {
  const s = await ejecutar("ffprobe", [
    "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", archivo,
  ]);
  const [w, h] = s.trim().split(",").map(Number);
  return w > h;
}

export async function clipEscena(v: Visual, segundos: number, salida: string) {
  if (v.tipo === "video") {
    const filtro = v.propio && (await esHorizontal(v.archivo)) ? ENCAJAR : RECORTAR;
    await ejecutar("ffmpeg", [
      "-y", "-loglevel", "error", "-filter_threads", "1", "-stream_loop", "-1", "-i", v.archivo, "-t", segundos.toFixed(3),
      "-filter_complex", filtro, "-an", ...CODEC, salida,
    ]);
    return;
  }
  const frames = Math.ceil(segundos * FPS);
  await ejecutar("ffmpeg", [
    "-y", "-loglevel", "error", "-i", v.archivo,
    "-vf",
    `scale=1620:2880:force_original_aspect_ratio=increase,crop=1620:2880,zoompan=z='min(zoom+0.0008,1.25)':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=${FPS},setsar=1`,
    "-frames:v", String(frames), ...CODEC, salida,
  ]);
}

function tiempoASS(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const seg = (s % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${seg}`;
}

export async function subtitulos(
  escenas: { texto: string; inicio: number; fin: number }[],
  salida: string,
) {
  const lineas: string[] = [];
  for (const e of escenas) {
    const palabras = e.texto.split(/\s+/).filter(Boolean);
    const grupos: string[] = [];
    for (let i = 0; i < palabras.length; i += 3) grupos.push(palabras.slice(i, i + 3).join(" "));
    const total = grupos.reduce((n, g) => n + g.length, 0);
    let t = e.inicio;
    for (const g of grupos) {
      const d = ((e.fin - e.inicio) * g.length) / total;
      const texto = g.toUpperCase().replace(/[{}\\]/g, "");
      lineas.push(
        `Dialogue: 0,${tiempoASS(t)},${tiempoASS(t + d)},Default,,0,0,0,,{\\fscx80\\fscy80\\t(0,90,\\fscx100\\fscy100)}${texto}`,
      );
      t += d;
    }
  }
  const ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Anton,135,&H0000F0FF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,2,0,1,9,4,2,60,60,560,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${lineas.join("\n")}
`;
  await writeFile(salida, ass);
}

export async function montarFinal(clips: string[], voz: string, ass: string, dir: string): Promise<string> {
  const lista = path.join(dir, "clips.txt");
  await writeFile(lista, clips.map((c) => `file '${c}'`).join("\n"));
  const unido = path.join(dir, "unido.mp4");
  await ejecutar("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", unido]);
  const final = path.join(dir, "final.mp4");
  const fuentes = path.join(process.cwd(), "fuentes");
  await ejecutar("ffmpeg", [
    "-y", "-loglevel", "error", "-i", unido, "-i", voz,
    "-vf", `subtitles=${ass}:fontsdir=${fuentes}`,
    ...CODEC, "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final,
  ]);
  return final;
}
