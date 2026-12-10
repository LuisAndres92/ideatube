import type { Guion, Idea, Parametros } from "./types";

const PLANTILLAS: ((t: string, a: string) => Omit<Idea, "etiquetas">)[] = [
  (t, a) => ({
    titulo: `7 errores de ${t} que casi todos cometen (y cómo evitarlos)`,
    titulosAlternativos: [
      `Deja de hacer esto en ${t}`,
      `Los errores de ${t} que nadie te cuenta`,
    ],
    gancho: `Si estás empezando con ${t}, es muy probable que estés cometiendo al menos 3 de estos errores ahora mismo.`,
    porQueFunciona: `Los listados de errores generan curiosidad y miedo a perderse algo; ${a} quiere evitar fallos.`,
  }),
  (t, a) => ({
    titulo: `Probé ${t} durante 30 días: esto fue lo que pasó`,
    titulosAlternativos: [
      `30 días de ${t}: resultados reales`,
      `¿Vale la pena ${t}? Mi experiencia de un mes`,
    ],
    gancho: `Hace 30 días empecé con ${t} sin saber nada. Hoy te muestro los resultados reales, buenos y malos.`,
    porQueFunciona: `Los retos personales generan conexión y prueba social para ${a}.`,
  }),
  (t, a) => ({
    titulo: `${cap(t)} explicado en 5 minutos (para principiantes)`,
    titulosAlternativos: [
      `Guía rápida de ${t} desde cero`,
      `Todo lo que necesitas saber de ${t}`,
    ],
    gancho: `En los próximos 5 minutos vas a entender ${t} mejor que el 90 % de las personas.`,
    porQueFunciona: `Promesa clara y tiempo concreto; ideal para búsquedas de ${a}.`,
  }),
  (t, a) => ({
    titulo: `La verdad sobre ${t} que nadie quiere decir`,
    titulosAlternativos: [
      `${cap(t)}: lo que no te cuentan`,
      `Por qué la mayoría fracasa con ${t}`,
    ],
    gancho: `Todo el mundo habla de ${t}, pero casi nadie menciona esto.`,
    porQueFunciona: `Rompe expectativas y genera comentarios y debate entre ${a}.`,
  }),
  (t, a) => ({
    titulo: `Cómo empezar con ${t} sin gastar dinero`,
    titulosAlternativos: [
      `${cap(t)} gratis: paso a paso`,
      `Empieza ${t} hoy con 0 pesos`,
    ],
    gancho: `No necesitas invertir nada para empezar con ${t}. Te muestro exactamente cómo.`,
    porQueFunciona: `Elimina la principal barrera de entrada de ${a}: el costo.`,
  }),
];

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function audienciaDe(p: Parametros) {
  return p.audiencia?.trim() || "tu audiencia";
}

export function ideasDemo(p: Parametros): Idea[] {
  const t = p.tema.trim();
  const etiquetaBase = t.toLowerCase().replace(/\s+/g, "");
  return PLANTILLAS.map((f) => ({
    ...f(t, audienciaDe(p)),
    etiquetas: [etiquetaBase, `${etiquetaBase}2027`, "tutorial", "español"],
  }));
}

export function guionDemo(p: Parametros, idea: Idea): Guion {
  const t = p.tema.trim();
  const corto = p.duracion === "short";
  const secciones = corto
    ? [
        { nombre: "Gancho", tiempo: "0-3 s", texto: idea.gancho },
        { nombre: "Contenido", tiempo: "3-45 s", texto: `Tres puntos rápidos sobre ${t}: qué es, el error más común y un consejo que puedes aplicar hoy.` },
        { nombre: "Cierre", tiempo: "45-60 s", texto: "Sígueme para la parte 2 y comenta qué tema quieres que explique." },
      ]
    : [
        { nombre: "Gancho", tiempo: "0:00-0:15", texto: idea.gancho },
        { nombre: "Presentación", tiempo: "0:15-0:45", texto: `Explica quién eres, por qué sabes de ${t} y qué va a aprender quien vea el video hasta el final.` },
        { nombre: "Punto 1", tiempo: "0:45-2:30", texto: `Contexto: qué es ${t} y por qué importa ahora. Usa un ejemplo personal.` },
        { nombre: "Punto 2", tiempo: "2:30-4:30", texto: `El núcleo del video: desarrolla la promesa del título con pasos concretos o ejemplos.` },
        { nombre: "Punto 3", tiempo: "4:30-6:00", texto: `Errores comunes y cómo evitarlos. Muestra un antes y después.` },
        { nombre: "Llamado a la acción", tiempo: "6:00-6:30", texto: "Pide suscripción y recomienda el siguiente video relacionado." },
      ];
  return {
    titulo: idea.titulo,
    secciones,
    descripcion: `${idea.gancho}\n\nEn este video aprenderás sobre ${t}.\n\n#${idea.etiquetas.slice(0, 3).join(" #")}`,
    miniatura: `Tu cara con expresión de sorpresa, texto grande de 3-4 palabras ("${cap(t).split(" ").slice(0, 3).join(" ")}") y fondo de alto contraste.`,
  };
}
