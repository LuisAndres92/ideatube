import { guionDemo, ideasDemo } from "./demo";
import { DURACIONES, TONOS, type Guion, type Idea, type Parametros } from "./types";

const BASE_URL = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
const MODELOS = (process.env.OPENAI_MODEL ?? "gpt-4o-mini")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
const REINTENTABLES = new Set([404, 429, 500, 503]);

export const contextoParametros = (p: Parametros) => contexto(p);

export const modoDemo = () => !process.env.OPENAI_API_KEY;

function contexto(p: Parametros) {
  return [
    `Tema o nicho: ${p.tema}`,
    `Audiencia: ${p.audiencia?.trim() || "público general hispanohablante"}`,
    `Tono: ${TONOS[p.tono]}`,
    `Formato: ${DURACIONES[p.duracion]}`,
  ].join("\n");
}

export async function pedirJSON<T>(prompt: string): Promise<T> {
  let ultimoEstado = 0;
  for (const modelo of MODELOS) {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: modelo,
        response_format: { type: "json_object" },
        temperature: 0.9,
        messages: [
          {
            role: "system",
            content:
              "Eres un estratega experto en YouTube para creadores hispanohablantes. Respondes siempre en español y solo con JSON válido.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const contenido: string = data.choices[0].message.content;
      return JSON.parse(contenido.replace(/^```(?:json)?\s*|\s*```$/g, "")) as T;
    }
    ultimoEstado = res.status;
    if (!REINTENTABLES.has(res.status)) break;
  }
  throw new Error(
    ultimoEstado === 429 || ultimoEstado === 503
      ? "La IA está saturada en este momento. Intenta de nuevo en unos segundos."
      : `Error del proveedor de IA (${ultimoEstado})`,
  );
}

export async function generarIdeas(p: Parametros): Promise<Idea[]> {
  if (modoDemo()) return ideasDemo(p);
  const r = await pedirJSON<{ ideas: Idea[] }>(
    `${contexto(p)}\n\nGenera 5 ideas de video con alto potencial de clics y retención. Devuelve JSON con la forma {"ideas":[{"titulo":string,"titulosAlternativos":[string,string],"gancho":string,"porQueFunciona":string,"etiquetas":[string]}]}. Títulos de máximo 70 caracteres.`,
  );
  return r.ideas;
}

export async function generarGuion(p: Parametros, idea: Idea): Promise<Guion> {
  if (modoDemo()) return guionDemo(p, idea);
  return pedirJSON<Guion>(
    `${contexto(p)}\n\nIdea elegida: ${idea.titulo}\nGancho: ${idea.gancho}\n\nEscribe el guion completo, listo para leer en cámara, dividido en secciones con marcas de tiempo acordes al formato. Incluye descripción para YouTube con hashtags y una sugerencia de miniatura. Devuelve JSON con la forma {"titulo":string,"secciones":[{"nombre":string,"tiempo":string,"texto":string}],"descripcion":string,"miniatura":string}.`,
  );
}
