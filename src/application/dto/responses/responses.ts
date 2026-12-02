// Respuestas que la aplicación entrega a la interfaz. Capa: aplicación.

export interface CancionResponse {
  id: number;
  nombre: string;
  ritmo: string;
  /** Duración en segundos. */
  duracion: number;
  /** Duración en formato "m:ss". */
  duracionTexto: string;
  album: string | null;
  posicionEnAlbum: number | null;
  banda: string | null;
  interprete: string | null;
  autor: string | null;
  fechaLanzamiento: string | null;
}

export interface UsuarioResponse { id: number; username: string; nombre: string; email: string }

/** Sesión sin el token: la interfaz nunca lo ve. */
export interface SessionResponse { usuario: UsuarioResponse; expiresAt: number }
