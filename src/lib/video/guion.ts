import { contextoParametros, modoDemo, pedirJSON } from "../ia";
import type { GuionShort, Idea, Parametros } from "../types";

export async function generarGuionShort(p: Parametros, idea: Idea): Promise<GuionShort> {
  if (modoDemo()) return guionShortDemo(p, idea);
  return pedirJSON<GuionShort>(
    `${contextoParametros(p)}\n\nIdea: ${idea.titulo}\nGancho: ${idea.gancho}\n\n` +
      "Escribe la narración de un YouTube Short / Instagram Reel de 30 a 45 segundos (entre 80 y 120 palabras en total), " +
      "en español neutro latino, con un gancho fuerte en la primera frase, ritmo rápido y un cierre que invite a seguir la cuenta. " +
      "Divídela en 5 a 7 escenas de 1 o 2 frases cortas. Para cada escena da: 'texto' (lo que se narra), " +
      "'busqueda' (2 a 4 palabras en inglés para buscar un clip de video de archivo que ilustre la escena, cosas concretas y filmables) y " +
      "'promptImagen' (descripción visual en inglés para generar una imagen vertical fotorrealista de la escena, sin texto) y " +
      "'promptVideo' (prompt en inglés para Google Veo: un plano cinematográfico vertical 9:16 de unos 8 segundos que ilustre la escena, con sujeto, acción, entorno, iluminación y movimiento de cámara; sin texto en pantalla ni diálogos). " +
      'Devuelve JSON con la forma {"titulo":string,"escenas":[{"texto":string,"busqueda":string,"promptImagen":string,"promptVideo":string}],"descripcion":string,"hashtags":[string]}. ' +
      "El título debe tener máximo 60 caracteres; los hashtags sin el símbolo #.",
  );
}

function guionShortDemo(p: Parametros, idea: Idea): GuionShort {
  const t = p.tema.trim();
  const frases = [
    idea.gancho,
    `Hoy te explico ${t} en menos de un minuto.`,
    `Primero: la mayoría empieza sin un plan claro, y ese es el error más común.`,
    `Segundo: empieza con pasos pequeños que puedas repetir cada día.`,
    `Tercero: mide tus resultados cada semana y ajusta.`,
    `Sígueme para la parte dos y comenta qué tema quieres que explique.`,
  ];
  return {
    titulo: idea.titulo.slice(0, 60),
    escenas: frases.map((texto) => ({
      texto,
      busqueda: "person using phone",
      promptImagen: `cinematic vertical photo about ${t}, dramatic lighting`,
      promptVideo: `Vertical 9:16 cinematic shot about ${t}, a young person in a modern apartment, warm natural light, slow push-in camera movement, no on-screen text`,
    })),
    descripcion: idea.gancho,
    hashtags: idea.etiquetas,
  };
}
