"use client";

import { useCallback, useEffect, useState } from "react";
import type { TrabajoVideo } from "@/lib/types";

type Canal = { id: string; titulo: string; miniatura?: string };
type Privacidad = "private" | "unlisted" | "public" | "programado";

const hashtags = (t: TrabajoVideo) => (t.guion?.hashtags ?? []).map((h) => `#${h.replace(/^#/, "")}`);

export default function PublicarYouTube({ video }: { video: TrabajoVideo }) {
  const [estado, setEstado] = useState<{ configurado: boolean; canal: Canal | null } | null>(null);
  const [titulo, setTitulo] = useState(video.guion?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(`${video.guion?.descripcion ?? ""}\n\n${hashtags(video).join(" ")}`.trim());
  const [privacidad, setPrivacidad] = useState<Privacidad>("public");
  const [fecha, setFecha] = useState("");
  const [sintetico, setSintetico] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [resultado, setResultado] = useState<{ url: string; privacidad: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargarEstado = useCallback(async () => {
    const res = await fetch("/api/youtube/estado");
    if (res.ok) setEstado(await res.json());
  }, []);

  useEffect(() => {
    cargarEstado();
    window.addEventListener("focus", cargarEstado);
    return () => window.removeEventListener("focus", cargarEstado);
  }, [cargarEstado]);

  useEffect(() => setResultado(null), [video.id, video.version]);

  async function salir() {
    await fetch("/api/youtube/salir", { method: "POST" });
    await cargarEstado();
  }

  async function publicar() {
    setSubiendo(true);
    setError(null);
    setResultado(null);
    try {
      const res = await fetch("/api/youtube/subir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: video.id,
          titulo,
          descripcion,
          etiquetas: video.guion?.hashtags ?? [],
          privacidad: privacidad === "programado" ? "private" : privacidad,
          publicarEn: privacidad === "programado" && fecha ? fecha : undefined,
          sintetico,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error inesperado");
      setResultado(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado");
    } finally {
      setSubiendo(false);
    }
  }

  if (!estado?.configurado) return null;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="mb-3 font-semibold">Publicar en YouTube</h3>
      {!estado.canal ? (
        <>
          <a
            href="/api/youtube/login"
            target="_blank"
            className="inline-block rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-500"
          >
            Conectar mi canal de YouTube
          </a>
          <p className="mt-2 text-xs text-zinc-500">
            Se abre una pestaña de Google: elige el canal donde quieres publicar y acepta. Si sale «Google no ha verificado esta
            aplicación», pulsa Configuración avanzada → Ir a IdeaTube.
          </p>
        </>
      ) : (
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2">
            {estado.canal.miniatura && <img src={estado.canal.miniatura} alt="" className="h-6 w-6 rounded-full" />}
            <span>
              Canal: <b>{estado.canal.titulo}</b>
            </span>
            <button type="button" onClick={salir} className="ml-auto text-xs text-zinc-400 hover:text-white">
              Cambiar canal
            </button>
          </div>
          <label className="block">
            <span className="mb-1 block text-zinc-400">Título ({titulo.length}/100)</span>
            <input
              value={titulo}
              maxLength={100}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 outline-none focus:border-red-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-zinc-400">Descripción</span>
            <textarea
              value={descripcion}
              rows={4}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 outline-none focus:border-red-500"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <select
              value={privacidad}
              onChange={(e) => setPrivacidad(e.target.value as Privacidad)}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
            >
              <option value="public">Público</option>
              <option value="unlisted">No listado</option>
              <option value="private">Privado</option>
              <option value="programado">Programado</option>
            </select>
            {privacidad === "programado" && (
              <input
                type="datetime-local"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
              />
            )}
          </div>
          <label className="flex gap-2">
            <input type="checkbox" checked={sintetico} onChange={(e) => setSintetico(e.target.checked)} className="accent-red-500" />
            <span className="text-zinc-300">
              Contiene contenido alterado o sintético que parece real (por ejemplo, un clip de Veo realista).
            </span>
          </label>
          <button
            type="button"
            onClick={publicar}
            disabled={subiendo || (privacidad === "programado" && !fecha)}
            className="rounded-lg bg-red-600 px-4 py-2 font-semibold hover:bg-red-500 disabled:opacity-50"
          >
            {subiendo ? "Subiendo a YouTube..." : "Publicar en YouTube"}
          </button>
          {error && <p className="rounded-lg bg-red-950 p-3 text-red-300">{error}</p>}
          {resultado && (
            <p className="rounded-lg bg-green-950 p-3 text-green-300">
              ¡Subido!{" "}
              <a href={resultado.url} target="_blank" rel="noreferrer" className="underline">
                Ver en YouTube
              </a>
              {resultado.privacidad === "private" && privacidad !== "private" && privacidad !== "programado" && (
                <span className="block text-xs text-green-400/80">
                  YouTube lo dejó privado porque la app aún no está auditada por Google. Cámbialo a público en YouTube Studio.
                </span>
              )}
            </p>
          )}
          <p className="text-xs text-zinc-500">
            Mientras Google no audite tu proyecto, YouTube puede dejar privados los videos subidos por la app. Si pasa, cámbialos a
            público en YouTube Studio.
          </p>
        </div>
      )}
    </div>
  );
}
