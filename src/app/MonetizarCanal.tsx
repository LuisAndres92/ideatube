"use client";

import { useEffect, useState } from "react";

const STUDIO = "https://studio.youtube.com";

const ETAPAS: { titulo: string; pasos: { id: string; texto: string; enlace?: string }[] }[] = [
  {
    titulo: "1. Requisitos para poder monetizar",
    pasos: [
      { id: "2pasos", texto: "Activa la verificación en dos pasos de tu cuenta de Google (obligatoria para el YPP).", enlace: "https://myaccount.google.com/signinoptions/two-step-verification" },
      { id: "verificar", texto: "Verifica el canal con tu teléfono y activa las funciones avanzadas (también obligatorias).", enlace: "https://www.youtube.com/verify" },
      { id: "pais", texto: "Studio → Configuración → Canal → Información básica: elige tu país de residencia." },
      { id: "aviso", texto: "Studio → Ingresos: pulsa «Recibir notificación» para que YouTube te avise cuando cumplas los requisitos.", enlace: STUDIO },
    ],
  },
  {
    titulo: "2. Configuración del canal",
    pasos: [
      { id: "perfil", texto: "Personalización: logo, banner, descripción, enlaces (Instagram) y correo de contacto." },
      { id: "keywords", texto: "Configuración → Canal: pega las palabras clave del canal." },
      { id: "defecto", texto: "Configuración → Valores de subida predeterminados: descripción base con hashtags, categoría, idioma español y «No es contenido creado para niños» (salvo que lo sea)." },
      { id: "marca", texto: "Personalización → Marca: marca de agua con tu logo o un botón de suscribirse (opcional)." },
      { id: "comentarios", texto: "Configuración → Comunidad: activa el filtro de comentarios inapropiados." },
      { id: "instagram", texto: "Crea la cuenta de Instagram con el mismo @ y pásala a cuenta Profesional (Creador)." },
    ],
  },
  {
    titulo: "3. Al subir cada Short",
    pasos: [
      { id: "revisar", texto: "Revisa el guion y cambia lo que suene genérico: tu opinión, ejemplos y datos verificados." },
      { id: "gancho", texto: "Reemplaza la escena 1 (el gancho) con un clip propio de Google Flow/Veo." },
      { id: "sintetico", texto: "Marca «Contenido alterado o sintético» si un clip o una voz de IA parece real." },
      { id: "titulo", texto: "Título corto con la palabra clave al inicio, descripción y 3 a 5 hashtags." },
      { id: "comentar", texto: "Responde los comentarios de la primera hora y fija uno con una pregunta." },
    ],
  },
  {
    titulo: "4. Crecer hasta monetizar",
    pasos: [
      { id: "ritmo", texto: "Publica 1 a 2 Shorts al día durante 90 días, a la misma hora." },
      { id: "analytics", texto: "Cada semana mira en Analytics qué Shorts retienen más (porcentaje que siguió viendo) y haz más de esos temas." },
      { id: "largos", texto: "Sube un video largo al mes que amplíe tu Short más visto: suma horas de visualización válidas." },
      { id: "serie", texto: "Agrupa Shorts en series o listas para que la gente vea varios seguidos." },
    ],
  },
];

const TOTAL = ETAPAS.reduce((n, e) => n + e.pasos.length, 0);
const CLAVE = "ideatube-monetizar";

export default function MonetizarCanal() {
  const [abierto, setAbierto] = useState(false);
  const [hechos, setHechos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      setHechos(JSON.parse(localStorage.getItem(CLAVE) ?? "{}"));
    } catch {}
  }, []);

  const marcar = (id: string) => {
    const nuevos = { ...hechos, [id]: !hechos[id] };
    setHechos(nuevos);
    localStorage.setItem(CLAVE, JSON.stringify(nuevos));
  };

  const completados = Object.values(hechos).filter(Boolean).length;

  return (
    <section className="mb-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <button type="button" onClick={() => setAbierto(!abierto)} className="flex w-full items-center justify-between text-left">
        <span>
          <span className="block text-lg font-semibold">Configura y monetiza tu canal</span>
          <span className="text-sm text-zinc-400">
            Ajustes de YouTube Studio y camino al Programa para Partners. {completados}/{TOTAL} pasos.
          </span>
        </span>
        <span className="text-2xl text-zinc-400">{abierto ? "−" : "+"}</span>
      </button>

      {abierto && (
        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
            <h4 className="mb-2 font-semibold text-zinc-100">Meta para monetizar con anuncios (YPP)</h4>
            <ul className="list-disc space-y-1 pl-5">
              <li><b>1000 suscriptores</b> y <b>10 millones de vistas de Shorts</b> en los últimos 90 días, o</li>
              <li><b>1000 suscriptores</b> y <b>4000 horas</b> de visualización de videos largos en los últimos 12 meses (las vistas en el feed de Shorts no cuentan).</li>
            </ul>
            <p className="mt-2 text-zinc-400">
              Antes de eso, YouTube puede ofrecer acceso anticipado (membresías, Super Thanks, compras) con requisitos menores. Revisa
              la sección Ingresos de Studio. Requisitos oficiales:{" "}
              <a href="https://support.google.com/youtube/answer/72851?hl=es" target="_blank" rel="noreferrer" className="text-red-400 underline">Ayuda de YouTube</a>.
            </p>
            <p className="mt-2 text-zinc-400">
              YouTube revisa el canal completo: no paga por contenido repetitivo o producido en masa sin aporte propio. Por eso cada Short debe
              tener tu revisión y algo original.
            </p>
          </div>

          {ETAPAS.map((etapa) => (
            <div key={etapa.titulo} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <h4 className="mb-2 font-semibold">{etapa.titulo}</h4>
              <ul className="space-y-2">
                {etapa.pasos.map((paso) => (
                  <li key={paso.id}>
                    <label className="flex cursor-pointer gap-3 text-sm">
                      <input type="checkbox" checked={!!hechos[paso.id]} onChange={() => marcar(paso.id)} className="mt-0.5 accent-red-500" />
                      <span className={hechos[paso.id] ? "text-zinc-500 line-through" : "text-zinc-300"}>
                        {paso.texto}{" "}
                        {paso.enlace && (
                          <a href={paso.enlace} target="_blank" rel="noreferrer" className="text-red-400 underline" onClick={(e) => e.stopPropagation()}>
                            Abrir
                          </a>
                        )}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
