// Convierte modelos del dominio en respuestas para la interfaz. Capa: aplicación.
import type { Cancion } from '../../domain/model/Cancion';
import type { Session } from '../../domain/model/Session';
import type { Usuario } from '../../domain/model/Usuario';
import type { CancionResponse, SessionResponse, UsuarioResponse } from '../dto/responses/responses';

export function toCancionResponse(c: Cancion): CancionResponse {
  return {
    // Una canción que viene del servidor siempre tiene id.
    id: c.id as number,
    nombre: c.nombre,
    ritmo: c.ritmo,
    duracion: c.duracion.segundos,
    duracionTexto: c.duracion.texto,
    album: c.album,
    posicionEnAlbum: c.posicionEnAlbum,
    banda: c.banda,
    interprete: c.interprete,
    autor: c.autor,
    fechaLanzamiento: c.fechaLanzamiento.value,
  };
}

export function toUsuarioResponse(u: Usuario): UsuarioResponse {
  return { id: u.id, username: u.username.value, nombre: u.nombre.value, email: u.email.value };
}

/** Descarta el token a propósito: no debe salir de la capa de aplicación. */
export function toSessionResponse(s: Session): SessionResponse {
  return { usuario: { ...s.usuario }, expiresAt: s.expiresAt };
}
