"use client";

import { useState } from "react";
import { ESTILOS_CANAL, type EstiloCanal, type ParametrosCanal, type PlanCanal } from "@/lib/types";

function Copiar({ texto }: { texto: string }) {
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

function Bloque({ titulo, copiar, children }: { titulo: string; copiar?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="font-semibold">{titulo}</h4>
        {copiar && <Copiar texto={copiar} />}
      </div>
      {children}
    </div>
  );
}

export default function CrearCanal({ onUsarNicho }: { onUsarNicho: (nicho: string, audiencia: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [p, setP] = useState<ParametrosCanal>({ nicho: "", audiencia: "", estilo: "faceless" });
  const [plan, setPlan] = useState<PlanCanal | null>(null);
  const [elegido, setElegido] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generarPlan() {
    setCargando(true);
    setError(null);
    try {
      const res = await fetch("/api/canal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error inesperado");
      setPlan(data);
      setElegido(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado");
    } finally {
      setCargando(false);
    }
  }

  const nombre = plan?.nombres[elegido];
  const conNombre = (prompt: string) => prompt.replaceAll("{NOMBRE}", `"${nombre?.nombre ?? ""}"`);

  return (
    <section className="mb-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <button type="button" onClick={() => setAbierto(!abierto)} className="flex w-full items-center justify-between text-left">
        <span>
          <span className="block text-lg font-semibold">¿No tienes canal? Créalo con IA</span>
          <span className="text-sm text-zinc-400">Nombre, @identificador, descripción, logo, banner y primeras ideas.</span>
        </span>
        <span className="text-2xl text-zinc-400">{abierto ? "−" : "+"}</span>
      </button>

      {abierto && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              generarPlan();
            }}
            className="grid gap-4 sm:grid-cols-2"
          >
            <label className="sm:col-span-2">
              <span className="mb-1 block text-sm text-zinc-400">Nicho del canal</span>
              <input
                required
                value={p.nicho}
                onChange={(e) => setP({ ...p, nicho: e.target.value })}
                placeholder="Ej.: crianza respetuosa, finanzas para jóvenes, curiosidades de historia"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-red-500"
              />
            </label>
            <label>
              <span className="mb-1 block text-sm text-zinc-400">Audiencia (opcional)</span>
              <input
                value={p.audiencia}
                onChange={(e) => setP({ ...p, audiencia: e.target.value })}
                placeholder="Ej.: padres primerizos en Latinoamérica"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-red-500"
              />
            </label>
            <label>
              <span className="mb-1 block text-sm text-zinc-400">Estilo</span>
              <select
                value={p.estilo}
                onChange={(e) => setP({ ...p, estilo: e.target.value as EstiloCanal })}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
              >
                {Object.entries(ESTILOS_CANAL).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              disabled={cargando}
              className="rounded-lg bg-red-600 px-4 py-3 font-semibold hover:bg-red-500 disabled:opacity-50 sm:col-span-2"
            >
              {cargando ? "Creando el plan del canal..." : plan ? "Generar otras opciones" : "Generar plan del canal"}
            </button>
          </form>

          {error && <p className="rounded-lg bg-red-950 p-3 text-red-300">{error}</p>}

          {plan && nombre && (
            <div className="space-y-4">
              <Bloque titulo="1. Elige el nombre">
                <div className="space-y-2">
                  {plan.nombres.map((n, i) => (
                    <label
                      key={i}
                      className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${i === elegido ? "border-red-500 bg-red-950/30" : "border-zinc-800"}`}
                    >
                      <input type="radio" checked={i === elegido} onChange={() => setElegido(i)} className="mt-1 accent-red-500" />
                      <span>
                        <span className="font-semibold">{n.nombre}</span> <span className="text-zinc-400">@{n.identificador}</span>
                        <span className="block text-sm text-zinc-400">{n.porQue}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  Si el @identificador ya está ocupado, YouTube te propone variantes al escribirlo.
                </p>
              </Bloque>

              <Bloque titulo="Descripción del canal" copiar={plan.descripcion}>
                <p className="whitespace-pre-line text-sm text-zinc-300">{plan.descripcion}</p>
              </Bloque>

              <div className="grid gap-4 sm:grid-cols-2">
                <Bloque titulo="Bio de Instagram" copiar={plan.bioInstagram}>
                  <p className="text-sm text-zinc-300">{plan.bioInstagram}</p>
                </Bloque>
                <Bloque titulo="Palabras clave" copiar={plan.palabrasClave.join(", ")}>
                  <p className="text-sm text-zinc-300">{plan.palabrasClave.join(", ")}</p>
                </Bloque>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Bloque titulo="Prompt del logo" copiar={conNombre(plan.promptLogo)}>
                  <p className="text-sm text-zinc-300">{conNombre(plan.promptLogo)}</p>
                </Bloque>
                <Bloque titulo="Prompt del banner" copiar={conNombre(plan.promptBanner)}>
                  <p className="text-sm text-zinc-300">{conNombre(plan.promptBanner)}</p>
                </Bloque>
              </div>
              <p className="text-xs text-zinc-500">
                Genera el logo y el banner pegando los prompts en{" "}
                <a href="https://gemini.google.com" target="_blank" rel="noreferrer" className="text-red-400 underline">Gemini</a> o{" "}
                <a href="https://labs.google/fx/tools/whisk" target="_blank" rel="noreferrer" className="text-red-400 underline">Whisk</a>.
              </p>

              <Bloque titulo="Pilares de contenido">
                <ul className="space-y-1 text-sm text-zinc-300">
                  {plan.pilares.map((pi, i) => (
                    <li key={i}><span className="font-semibold">{pi.nombre}:</span> {pi.descripcion}</li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-zinc-400"><span className="font-semibold text-zinc-200">Frecuencia:</span> {plan.frecuencia}</p>
              </Bloque>

              <Bloque titulo="Primeros 10 Shorts" copiar={plan.primerasIdeas.join("\n")}>
                <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-300">
                  {plan.primerasIdeas.map((idea, i) => <li key={i}>{idea}</li>)}
                </ol>
              </Bloque>

              <Bloque titulo="2. Crea el canal en YouTube (2 min)">
                <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-300">
                  <li>
                    Abre{" "}
                    <a href="https://www.youtube.com/account" target="_blank" rel="noreferrer" className="text-red-400 underline">youtube.com/account</a>{" "}
                    y pulsa <b>Crear un canal nuevo</b>.
                  </li>
                  <li>Escribe el nombre <b>{nombre.nombre}</b> y el identificador <b>@{nombre.identificador}</b>.</li>
                  <li>
                    En{" "}
                    <a href="https://studio.youtube.com" target="_blank" rel="noreferrer" className="text-red-400 underline">YouTube Studio</a>{" "}
                    → <b>Personalización</b>: pega la descripción y sube el logo y el banner.
                  </li>
                  <li>En Studio → <b>Configuración → Canal</b>: pega las palabras clave.</li>
                  <li>Opcional: crea la cuenta de Instagram con el mismo @ y la bio.</li>
                </ol>
                <button
                  type="button"
                  onClick={() => {
                    onUsarNicho(p.nicho, p.audiencia ?? "");
                    setAbierto(false);
                  }}
                  className="mt-4 rounded-lg border border-red-600 px-3 py-2 text-sm hover:bg-red-600"
                >
                  Usar este nicho para generar ideas y Shorts
                </button>
              </Bloque>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
