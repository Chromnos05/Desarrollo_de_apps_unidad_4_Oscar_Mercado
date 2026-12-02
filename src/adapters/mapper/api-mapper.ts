// Traduce entre el JSON de la API y los modelos del dominio. Capa: adaptadores.
import { RITMO_POR_DEFECTO } from '../../domain/constants/musica';
import { Cancion } from '../../domain/model/Cancion';
import type { Session } from '../../domain/model/Session';
import { Usuario } from '../../domain/model/Usuario';
import type { CancionRequest } from '../dto/requests/api-requests';
import type { CancionApi, SesionApi, UsuarioApi } from '../dto/responses/api-responses';

/** Vigencia que se asume cuando el token no permite leer su vencimiento. */
const RESPALDO_MS = 23 * 3600 * 1000;

/** Referencia lejana para que el límite de "hoy + 1 año" no se aplique a datos del servidor. */
const HOY_LEJANO = new Date(9998, 11, 31);

/** Devuelve la fecha si es un día real en formato AAAA-MM-DD; si no, null. */
function fechaValida(raw: string | null): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((raw ?? '').trim());
  if (!m) return null;
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const real = new Date(anio, mes - 1, dia);
  const existe = real.getFullYear() === anio && real.getMonth() === mes - 1 && real.getDate() === dia;
  return existe ? m[0] : null;
}

/**
 * Convierte la canción de la API en el modelo del dominio.
 * Los datos del servidor se muestran aunque no pasen las reglas de los
 * formularios (ritmo desconocido, fecha futura, duración decimal...): aquí se
 * ajustan para que la construcción nunca falle. Si el usuario edita la
 * canción, el formulario vuelve a validarla con las reglas normales.
 */
export function cancionDesdeApi(dto: CancionApi): Cancion {
  const posicion = dto.posicionEnAlbum;
  // Solo afecta a lo que se muestra: el servidor conserva su valor original.
  const duracion = Number.isFinite(dto.duracion) && dto.duracion > 0 ? Math.max(1, Math.round(dto.duracion)) : 1;
  return new Cancion({
    id: dto.id,
    nombre: (dto.nombre ?? '').trim() === '' ? '(sin nombre)' : dto.nombre,
    ritmo: (dto.ritmo ?? '').trim() === '' ? RITMO_POR_DEFECTO : dto.ritmo,
    duracion,
    album: dto.album,
    posicionEnAlbum: typeof posicion === 'number' && Number.isInteger(posicion) && posicion > 0 ? posicion : null,
    banda: dto.banda,
    interprete: dto.interprete,
    autor: dto.autor,
    fechaLanzamiento: fechaValida(dto.fechaLanzamiento),
  }, HOY_LEJANO);
}

/** Arma el cuerpo para crear o actualizar; el id va en la ruta, no en el cuerpo. */
export function cancionAApi(c: Cancion): CancionRequest {
  return {
    nombre: c.nombre,
    ritmo: c.ritmo,
    duracion: c.duracion.segundos,
    album: c.album,
    posicionEnAlbum: c.posicionEnAlbum,
    banda: c.banda,
    interprete: c.interprete,
    autor: c.autor,
    fechaLanzamiento: c.fechaLanzamiento.value,
  };
}

export function usuarioDesdeApi(dto: UsuarioApi): Usuario {
  return new Usuario(dto.id, dto.username, dto.nombre, dto.email);
}

/** Lee `exp` (segundos) del payload del JWT y lo devuelve en ms, o null si no se puede. */
function vencimientoDelToken(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    // Base64URL → Base64, con el relleno que atob necesita.
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const exp = (JSON.parse(atob(base64)) as { exp?: unknown } | null)?.exp;
    return typeof exp === 'number' && Number.isFinite(exp) ? exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Convierte la respuesta de login/registro en una sesión.
 * Solo se lee el payload del token para saber cuándo vence: la firma no se
 * verifica aquí, de eso se encarga el backend en cada petición.
 * @param ahora Instante actual en ms (se inyecta para poder probar).
 */
export function sesionDesdeApi(dto: SesionApi, ahora: number = Date.now()): Session {
  return {
    token: dto.token,
    expiresAt: vencimientoDelToken(dto.token) ?? ahora + RESPALDO_MS,
    usuario: { id: dto.usuario.id, username: dto.usuario.username, nombre: dto.usuario.nombre, email: dto.usuario.email },
  };
}
