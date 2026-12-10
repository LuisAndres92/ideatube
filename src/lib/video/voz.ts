import { writeFile } from "node:fs/promises";
import path from "node:path";
import { ejecutar } from "./exec";

const MODELOS_TTS = (process.env.GEMINI_TTS_MODEL ?? "gemini-2.5-flash-preview-tts,gemini-3.1-flash-tts-preview")
  .split(",")
  .map((m) => m.trim());
const VOZ_GEMINI = process.env.GEMINI_TTS_VOICE ?? "Puck";
const VOZ_EDGE = process.env.EDGE_TTS_VOICE ?? "es-CO-GonzaloNeural";

async function vozGemini(texto: string, pcm: string): Promise<boolean> {
  for (const modelo of MODELOS_TTS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.OPENAI_API_KEY ?? "" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Lee en español latino con tono enérgico y cercano de creador de YouTube Shorts, ritmo rápido y natural:\n\n${texto}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOZ_GEMINI } } },
          },
        }),
      },
    );
    if (!res.ok) continue;
    const data = await res.json();
    const b64 = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!b64) continue;
    await writeFile(pcm, Buffer.from(b64, "base64"));
    return true;
  }
  return false;
}

export async function generarVoz(texto: string, dir: string): Promise<string> {
  const salida = path.join(dir, "voz.wav");
  const usarGemini = (process.env.OPENAI_BASE_URL ?? "").includes("generativelanguage");
  const pcm = path.join(dir, "voz.pcm");
  if (usarGemini && (await vozGemini(texto, pcm))) {
    await ejecutar("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", pcm, salida]);
    return salida;
  }
  const mp3 = path.join(dir, "voz.mp3");
  await ejecutar("edge-tts", ["--voice", VOZ_EDGE, "--rate", "+8%", "--text", texto, "--write-media", mp3]);
  await ejecutar("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-ar", "44100", salida]);
  return salida;
}
