"use client";

import { useEffect, useState } from "react";
import CrearCanal from "./CrearCanal";
import MonetizarCanal from "./MonetizarCanal";
import PublicarYouTube from "./PublicarYouTube";
import {
  DURACIONES,
  TONOS,
  type Duracion,
  type Guion,
  type Idea,
  type Parametros,
  type Respuesta,
  type Solicitud,
  type Tono,
  type TrabajoVideo,
} from "@/lib/types";

async function generar(solicitud: Solicitud): Promise<Respuesta> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(solicitud),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Error inesperado");
  return data;
}

function BotonCopiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(texto);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 1500);
      }}
      className="text-xs text-zinc-400 hover:text-white"
    >
      {copiado ? "¡Copiado!" : "Copiar"}
    </button>
  );
}

export default function Home() {
  const [parametros, setParametros] = useState<Parametros>({
    tema: "",
    audiencia: "",
    tono: "educativo",
    duracion: "medio",
  });
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [guion, setGuion] = useState<Guion | null>(null);
  const [cargando, setCargando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [video, setVideo] = useState<TrabajoVideo | null>(null);

  const videoEnCurso = video !== null && video.estado !== "listo" && video.estado !== "error";

  useEffect(() => {
    if (!video || !videoEnCurso) return;
    const intervalo = setInterval(async () => {
      const res = await fetch(`/api/video/${video.id}`);
      if (res.ok) setVideo(await res.json());
    }, 2000);
    return () => clearInterval(intervalo);
  }, [video, videoEnCurso]);

  async function reemplazarEscena(indice: number, archivo: File) {
    if (!video) return;
    setError(null);
    const datos = new FormData();
    datos.append("archivo", archivo);
    const res = await fetch(`/api/video/${video.id}/escena/${indice}`, { method: "POST", body: datos });
    const data = await res.json();
    if (!res.ok) return setError(data.error ?? "Error inesperado");
    setVideo(data);
  }

  async function crearVideo(idea: Idea) {
    setError(null);
    const res = await fetch("/api/video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parametros, idea }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error ?? "Error inesperado");
    setVideo(data);
    setTimeout(() => document.getElementById("video")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  async function ejecutar(solicitud: Solicitud, etiqueta: string) {
    setCargando(etiqueta);
    setError(null);
    try {
      const r = await generar(solicitud);
      setDemo(r.demo);
      if (r.tipo === "ideas") {
        setIdeas(r.ideas);
        setGuion(null);
      } else {
        setGuion(r.guion);
        setTimeout(() => document.getElementById("guion")?.scrollIntoView({ behavior: "smooth" }), 50);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado");
    } finally {
      setCargando(null);
    }
  }

  const textoGuion = guion
    ? `${guion.titulo}\n\n${guion.secciones.map((s) => `[${s.tiempo}] ${s.nombre}\n${s.texto}`).join("\n\n")}\n\nDESCRIPCIÓN\n${guion.descripcion}\n\nMINIATURA\n${guion.miniatura}`
    : "";

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Idea<span className="text-red-500">Tube</span>
          </h1>
          <p className="mt-3 text-zinc-400">
            Ideas, guiones y videos Short para YouTube e Instagram.
          </p>
        </header>

        <CrearCanal
          onUsarNicho={(tema, audiencia) => {
            setParametros({ ...parametros, tema, audiencia, duracion: "short" });
            setTimeout(() => document.getElementById("formulario")?.scrollIntoView({ behavior: "smooth" }), 50);
          }}
        />

        <MonetizarCanal />

        <form
          id="formulario"
          onSubmit={(e) => {
            e.preventDefault();
            ejecutar({ tipo: "ideas", parametros }, "ideas");
          }}
          className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:grid-cols-2"
        >
          <label className="sm:col-span-2">
            <span className="mb-1 block text-sm text-zinc-400">Tema o nicho</span>
            <input
              required
              value={parametros.tema}
              onChange={(e) => setParametros({ ...parametros, tema: e.target.value })}
              placeholder="Ej.: finanzas personales, programación con IA, recetas veganas"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-red-500"
            />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-sm text-zinc-400">Audiencia (opcional)</span>
            <input
              value={parametros.audiencia}
              onChange={(e) => setParametros({ ...parametros, audiencia: e.target.value })}
              placeholder="Ej.: jóvenes de 18 a 25 años en Latinoamérica"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-red-500"
            />
          </label>
          <label>
            <span className="mb-1 block text-sm text-zinc-400">Tono</span>
            <select
              value={parametros.tono}
              onChange={(e) => setParametros({ ...parametros, tono: e.target.value as Tono })}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            >
              {Object.entries(TONOS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm text-zinc-400">Formato</span>
            <select
              value={parametros.duracion}
              onChange={(e) => setParametros({ ...parametros, duracion: e.target.value as Duracion })}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            >
              {Object.entries(DURACIONES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={cargando !== null}
            className="rounded-lg bg-red-600 px-4 py-3 font-semibold hover:bg-red-500 disabled:opacity-50 sm:col-span-2"
          >
            {cargando === "ideas" ? "Generando ideas..." : "Generar ideas"}
          </button>
        </form>

        {error && <p className="mt-4 rounded-lg bg-red-950 p-3 text-red-300">{error}</p>}
        {demo && (ideas.length > 0 || guion) && (
          <p className="mt-4 rounded-lg bg-amber-950 p-3 text-sm text-amber-300">
            Modo demo: resultados de plantilla. Configura una clave de IA para obtener contenido personalizado.
          </p>
        )}

        {ideas.length > 0 && (
          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-semibold">Ideas</h2>
            {ideas.map((idea, i) => (
              <article key={i} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-lg font-semibold">{idea.titulo}</h3>
                  <BotonCopiar texto={idea.titulo} />
                </div>
                <ul className="mt-2 space-y-1 text-sm text-zinc-400">
                  {idea.titulosAlternativos.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
                <p className="mt-3"><span className="text-zinc-400">Gancho:</span> {idea.gancho}</p>
                <p className="mt-1 text-sm text-zinc-400">{idea.porQueFunciona}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {idea.etiquetas.map((t) => (
                    <span key={t} className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs">#{t}</span>
                  ))}
                  <button
                    type="button"
                    disabled={cargando !== null}
                    onClick={() => ejecutar({ tipo: "guion", parametros, idea }, `guion-${i}`)}
                    className="ml-auto rounded-lg border border-red-600 px-3 py-1.5 text-sm hover:bg-red-600 disabled:opacity-50"
                  >
                    {cargando === `guion-${i}` ? "Escribiendo guion..." : "Generar guion"}
                  </button>
                  <button
                    type="button"
                    disabled={videoEnCurso}
                    onClick={() => crearVideo(idea)}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold hover:bg-red-500 disabled:opacity-50"
                  >
                    Crear video Short
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}

        {video && (
          <section id="video" className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-2xl font-semibold">Video Short</h2>
            {video.estado === "error" ? (
              <p className="mt-3 text-red-300">No se pudo crear el video: {video.error}</p>
            ) : video.estado !== "listo" ? (
              <p className="mt-3 animate-pulse text-zinc-300">
                {video.progreso}... {video.version > 0 ? "(unos segundos)" : "(puede tardar 1-2 min)"}
              </p>
            ) : (
              <div className="mt-4 grid gap-6 sm:grid-cols-[280px_1fr]">
                <video
                  src={`/api/video/${video.id}/archivo?v=${video.version}`}
                  controls
                  className="aspect-[9/16] w-full rounded-xl bg-black"
                />
                <div className="space-y-4">
                  <a
                    href={`/api/video/${video.id}/archivo?v=${video.version}`}
                    download={`short-${video.id.slice(0, 8)}.mp4`}
                    className="inline-block rounded-lg bg-red-600 px-4 py-2 font-semibold hover:bg-red-500"
                  >
                    Descargar MP4
                  </a>
                  {video.guion && (
                    <>
                      <div>
                        <div className="flex justify-between">
                          <h3 className="font-semibold">Título</h3>
                          <BotonCopiar texto={video.guion.titulo} />
                        </div>
                        <p className="text-sm text-zinc-300">{video.guion.titulo}</p>
                      </div>
                      <div>
                        <div className="flex justify-between">
                          <h3 className="font-semibold">Descripción y hashtags</h3>
                          <BotonCopiar
                            texto={`${video.guion.descripcion}\n\n${video.guion.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}`}
                          />
                        </div>
                        <p className="whitespace-pre-line text-sm text-zinc-300">{video.guion.descripcion}</p>
                        <p className="mt-2 text-sm text-red-400">
                          {video.guion.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}
                        </p>
                      </div>
                    </>
                  )}
                  <PublicarYouTube key={video.id} video={video} />
                </div>
              </div>
            )}
            {video.escenas && (video.estado === "listo" || video.version > 0) && (
              <div className="mt-8">
                <h3 className="font-semibold">Escenas</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Copia el prompt, crea el clip en{" "}
                  <a href="https://labs.google/flow" target="_blank" rel="noreferrer" className="text-red-400 underline">
                    Google Flow
                  </a>{" "}
                  (formato vertical 9:16), descárgalo y súbelo aquí para reemplazar la escena.
                </p>
                <ol className="mt-4 space-y-3">
                  {video.escenas.map((e, i) => (
                    <li key={i} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-red-400">
                          Escena {i + 1}{" "}
                          <span className="font-normal text-zinc-500">
                            · {e.inicio.toFixed(1)}-{e.fin.toFixed(1)} s{e.propia ? " · clip propio" : ""}
                          </span>
                        </p>
                        <div className="flex items-center gap-3">
                          <BotonCopiar texto={e.promptVideo} />
                          <label
                            className={`cursor-pointer rounded-lg border border-zinc-700 px-3 py-1 text-xs hover:border-red-500 ${video.estado !== "listo" ? "pointer-events-none opacity-50" : ""}`}
                          >
                            Reemplazar
                            <input
                              type="file"
                              accept="video/*,image/*"
                              className="hidden"
                              onChange={(ev) => {
                                const archivo = ev.target.files?.[0];
                                if (archivo) reemplazarEscena(i, archivo);
                                ev.target.value = "";
                              }}
                            />
                          </label>
                        </div>
                      </div>
                      <p className="mt-2 text-sm">{e.texto}</p>
                      <p className="mt-2 text-xs text-zinc-500">Prompt para Flow: {e.promptVideo}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        )}

        {guion && (
          <section id="guion" className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-semibold">{guion.titulo}</h2>
              <BotonCopiar texto={textoGuion} />
            </div>
            <ol className="mt-6 space-y-5">
              {guion.secciones.map((s, i) => (
                <li key={i}>
                  <p className="text-sm font-semibold text-red-400">
                    {s.nombre} <span className="font-normal text-zinc-500">· {s.tiempo}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line">{s.texto}</p>
                </li>
              ))}
            </ol>
            <h3 className="mt-8 font-semibold">Descripción</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-zinc-300">{guion.descripcion}</p>
            <h3 className="mt-6 font-semibold">Miniatura sugerida</h3>
            <p className="mt-1 text-sm text-zinc-300">{guion.miniatura}</p>
          </section>
        )}
      </div>
    </main>
  );
}
