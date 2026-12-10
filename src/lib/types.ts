export type Duracion = "short" | "medio" | "largo";
export type Tono = "educativo" | "entretenido" | "inspirador" | "polemico";

export interface Parametros {
  tema: string;
  audiencia?: string;
  tono: Tono;
  duracion: Duracion;
}

export interface Idea {
  titulo: string;
  titulosAlternativos: string[];
  gancho: string;
  porQueFunciona: string;
  etiquetas: string[];
}

export interface SeccionGuion {
  nombre: string;
  tiempo: string;
  texto: string;
}

export interface Guion {
  titulo: string;
  secciones: SeccionGuion[];
  descripcion: string;
  miniatura: string;
}

export type Solicitud =
  | { tipo: "ideas"; parametros: Parametros }
  | { tipo: "guion"; parametros: Parametros; idea: Idea };

export type Respuesta =
  | { tipo: "ideas"; ideas: Idea[]; demo: boolean }
  | { tipo: "guion"; guion: Guion; demo: boolean };

export const DURACIONES: Record<Duracion, string> = {
  short: "Short (menos de 60 s)",
  medio: "Video medio (5-8 min)",
  largo: "Video largo (10-15 min)",
};

export const TONOS: Record<Tono, string> = {
  educativo: "Educativo",
  entretenido: "Entretenido",
  inspirador: "Inspirador",
  polemico: "Polémico",
};
