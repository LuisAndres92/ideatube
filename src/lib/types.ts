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

export interface EscenaShort {
  texto: string;
  busqueda: string;
  promptImagen: string;
  promptVideo?: string;
}

export interface GuionShort {
  titulo: string;
  escenas: EscenaShort[];
  descripcion: string;
  hashtags: string[];
}

export type EstadoVideo = "en_cola" | "guion" | "voz" | "visuales" | "montaje" | "listo" | "error";

export interface EscenaVideo {
  texto: string;
  inicio: number;
  fin: number;
  promptVideo: string;
  propia: boolean;
}

export interface TrabajoVideo {
  id: string;
  estado: EstadoVideo;
  progreso: string;
  version: number;
  guion?: GuionShort;
  escenas?: EscenaVideo[];
  error?: string;
}

export type EstiloCanal = "faceless" | "cara" | "mixto";

export const ESTILOS_CANAL: Record<EstiloCanal, string> = {
  faceless: "Sin mostrar la cara (voz IA y clips)",
  cara: "Mostrando la cara",
  mixto: "Mixto",
};

export interface ParametrosCanal {
  nicho: string;
  audiencia?: string;
  estilo: EstiloCanal;
}

export interface NombreCanal {
  nombre: string;
  identificador: string;
  porQue: string;
}

export interface PlanCanal {
  nombres: NombreCanal[];
  descripcion: string;
  bioInstagram: string;
  palabrasClave: string[];
  pilares: { nombre: string; descripcion: string }[];
  primerasIdeas: string[];
  promptLogo: string;
  promptBanner: string;
  frecuencia: string;
}
