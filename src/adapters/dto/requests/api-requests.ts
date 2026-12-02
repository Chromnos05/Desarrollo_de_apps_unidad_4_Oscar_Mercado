// Cuerpos de las peticiones que la app envía a la API. Capa: adaptadores.
import type { CancionApi } from '../responses/api-responses';

/** Cuerpo de crear o actualizar una canción: lo mismo que la respuesta, sin id. */
export type CancionRequest = Omit<CancionApi, 'id'>;

export interface LoginRequest {
  usuario: string;
  password: string;
}

export interface RegistroRequest {
  username: string;
  nombre: string;
  email: string;
  password: string;
}

export interface RecuperarRequest {
  email: string;
}

export interface RestablecerRequest {
  email: string;
  codigo: string;
  nuevaPassword: string;
}

export interface PerfilRequest {
  username: string;
  nombre: string;
}

export interface CambiarPasswordRequest {
  passwordActual: string;
  nuevaPassword: string;
}
