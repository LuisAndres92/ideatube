import { modoDemo, pedirJSON } from "./ia";
import { ESTILOS_CANAL, type ParametrosCanal, type PlanCanal } from "./types";

const limpiarIdentificador = (s: string) =>
  s.replace(/^@/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9._-]/g, "").slice(0, 30);

export async function generarPlanCanal(p: ParametrosCanal): Promise<PlanCanal> {
  if (modoDemo()) throw new Error("Configura una clave de IA para crear el plan del canal.");
  const plan = await pedirJSON<PlanCanal>(
    [
      `Nicho: ${p.nicho}`,
      `Audiencia: ${p.audiencia?.trim() || "público general hispanohablante"}`,
      `Estilo: ${ESTILOS_CANAL[p.estilo]}`,
      "",
      "Diseña la identidad de un canal NUEVO de YouTube Shorts e Instagram Reels en español para este nicho.",
      "Requisitos:",
      "- 5 nombres de canal cortos (máximo 25 caracteres), memorables, fáciles de pronunciar y sin marcas registradas.",
      "- Para cada nombre, un identificador (@handle) de 3 a 30 caracteres, solo letras sin tildes, números, punto, guion o guion bajo, sin el @.",
      "- Descripción del canal para YouTube de 600 a 900 caracteres: qué ofrece, para quién, frecuencia y llamada a suscribirse, con palabras clave naturales.",
      "- Bio de Instagram de máximo 150 caracteres.",
      "- 10 a 15 palabras clave del canal.",
      "- 3 o 4 pilares de contenido.",
      "- 10 ideas de primeros Shorts (solo el título).",
      "- Prompt en inglés para generar el logo (circular, simple, legible en tamaño pequeño) y otro para el banner (formato 16:9 muy ancho, título y elementos clave solo en una franja horizontal central, bordes con fondo decorativo). En ambos prompts escribe literalmente {NOMBRE} donde va el nombre del canal, sin elegir uno de los 5.",
      "- Frecuencia de publicación recomendada para crecer, en una frase.",
      'Devuelve JSON con la forma {"nombres":[{"nombre":string,"identificador":string,"porQue":string}],"descripcion":string,"bioInstagram":string,"palabrasClave":[string],"pilares":[{"nombre":string,"descripcion":string}],"primerasIdeas":[string],"promptLogo":string,"promptBanner":string,"frecuencia":string}.',
    ].join("\n"),
  );
  plan.nombres = plan.nombres.map((n) => ({ ...n, identificador: limpiarIdentificador(n.identificador) }));
  return plan;
}
