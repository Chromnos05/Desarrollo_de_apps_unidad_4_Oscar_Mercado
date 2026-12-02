// Formas de las respuestas de la API que usan los adaptadores. Capa: adaptadores.

/** Cuerpo que devuelve el backend cuando una petición falla. */
export interface ErrorResponse {
  estado: number;
  error: string;
  mensaje: string;
}

/** Canción tal como la devuelve la API; los opcionales pueden venir en null. */
export interface CancionApi {
  id: number;
  nombre: string;
  ritmo: string;
  duracion: number;
  album: string | null;
  posicionEnAlbum: number | null;
  banda: string | null;
  interprete: string | null;
  autor: string | null;
  /** "AAAA-MM-DD" o null. */
  fechaLanzamiento: string | null;
}

export interface UsuarioApi {
  id: number;
  username: string;
  nombre: string;
  email: string;
}

/** Respuesta de login y registro. */
export interface SesionApi {
  token: string;
  usuario: UsuarioApi;
}

/** Respuesta de las rutas que solo informan con un mensaje. */
export interface MensajeApi {
  mensaje: string;
}
