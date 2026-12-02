// Pruebas del mapper entre el JSON de la API y el dominio. Capa: adaptadores.
import { describe, expect, it } from 'vitest';
import { cancionAApi, cancionDesdeApi, sesionDesdeApi, usuarioDesdeApi } from '../../../src/adapters/mapper/api-mapper';
import type { CancionApi, SesionApi } from '../../../src/adapters/dto/responses/api-responses';

const BOHEMIAN: CancionApi = {
  id: 1, nombre: 'Bohemian Rhapsody', ritmo: 'Rock', duracion: 354,
  album: 'A Night at the Opera', posicionEnAlbum: 11, banda: 'Queen',
  interprete: 'Freddie Mercury', autor: 'Freddie Mercury', fechaLanzamiento: '1975-10-31',
};

/** Arma un JWT de juguete: solo importa el payload; la firma es relleno. */
function jwtCon(payload: unknown): string {
  const b64url = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${b64url({ alg: 'HS256' })}.${b64url(payload)}.firma`;
}

const USUARIO = { id: 3, username: 'ana', nombre: 'Ana Pérez', email: 'ana@correo.com' };

describe('cancionDesdeApi / cancionAApi', () => {
  it('el ejemplo de la API ida y vuelta conserva todos los campos', () => {
    const cancion = cancionDesdeApi(BOHEMIAN);
    expect(cancion.id).toBe(1);
    expect(cancion.duracion.segundos).toBe(354);
    expect(cancion.fechaLanzamiento.value).toBe('1975-10-31');
    const { id, ...sinId } = BOHEMIAN;
    expect(id).toBe(1);
    expect(cancionAApi(cancion)).toEqual(sinId);
  });

  it('acepta datos antiguos: opcionales null y un ritmo fuera de la lista', () => {
    const dto: CancionApi = {
      ...BOHEMIAN, ritmo: 'Bolero', album: null, posicionEnAlbum: null, banda: null,
      interprete: null, autor: null, fechaLanzamiento: null,
    };
    const cancion = cancionDesdeApi(dto);
    expect(cancion.ritmo).toBe('Bolero');
    const salida = cancionAApi(cancion);
    expect(salida.ritmo).toBe('Bolero');
    expect(salida.album).toBeNull();
    expect(salida.fechaLanzamiento).toBeNull();
    expect('id' in salida).toBe(false);
  });
});

describe('cancionDesdeApi con datos antiguos del servidor', () => {
  const con = (cambios: Partial<CancionApi>) => cancionDesdeApi({ ...BOHEMIAN, ...cambios });
  const anioQueViene = new Date().getFullYear() + 2;

  it('conserva una fecha futura (más de un año adelante)', () => {
    expect(con({ fechaLanzamiento: `${anioQueViene}-06-15` }).fechaLanzamiento.value).toBe(`${anioQueViene}-06-15`);
  });

  it('una fecha mal formada o imposible pasa a null', () => {
    expect(con({ fechaLanzamiento: '31/10/1975' }).fechaLanzamiento.value).toBeNull();
    expect(con({ fechaLanzamiento: '2026-02-30' }).fechaLanzamiento.value).toBeNull();
  });

  it('una posición 0 o no entera pasa a null', () => {
    expect(con({ posicionEnAlbum: 0 }).posicionEnAlbum).toBeNull();
    expect(con({ posicionEnAlbum: 1.5 }).posicionEnAlbum).toBeNull();
  });

  it('redondea la duración no entera y sube a 1 la no positiva', () => {
    expect(con({ duracion: 354.5 }).duracion.segundos).toBe(355);
    expect(con({ duracion: 0 }).duracion.segundos).toBe(1);
    expect(con({ duracion: 0.2 }).duracion.segundos).toBe(1);
    expect(con({ duracion: Number.NaN }).duracion.segundos).toBe(1);
  });

  it('nombre o ritmo vacíos no lanzan error', () => {
    const c = con({ nombre: '  ', ritmo: '' });
    expect(c.nombre).toBe('(sin nombre)');
    expect(c.ritmo).toBe('Rock');
  });

  it('una fila antigua combinada se mapea completa', () => {
    const c = con({
      ritmo: 'Bolero', album: null, posicionEnAlbum: null, banda: null,
      interprete: null, autor: null, fechaLanzamiento: `${anioQueViene}-01-01`,
    });
    expect(c.ritmo).toBe('Bolero');
    expect(c.fechaLanzamiento.value).toBe(`${anioQueViene}-01-01`);
  });
});

describe('usuarioDesdeApi', () => {
  it('construye el usuario del dominio', () => {
    const u = usuarioDesdeApi(USUARIO);
    expect(u.id).toBe(3);
    expect(u.username.value).toBe('ana');
    expect(u.email.value).toBe('ana@correo.com');
  });
});

describe('sesionDesdeApi', () => {
  it('toma el vencimiento del exp del token (en segundos)', () => {
    const dto: SesionApi = { token: jwtCon({ exp: 2000000000 }), usuario: USUARIO };
    const s = sesionDesdeApi(dto, 1000);
    expect(s.expiresAt).toBe(2000000000000);
    expect(s.token).toBe(dto.token);
    expect(s.usuario).toEqual(USUARIO);
  });

  it('con un token ilegible usa ahora + 23 h', () => {
    expect(sesionDesdeApi({ token: 'basura', usuario: USUARIO }, 1000).expiresAt).toBe(1000 + 23 * 3600 * 1000);
  });

  it('con exp que no es un número usa el respaldo', () => {
    const dto: SesionApi = { token: jwtCon({ exp: 'mañana' }), usuario: USUARIO };
    expect(sesionDesdeApi(dto, 5).expiresAt).toBe(5 + 23 * 3600 * 1000);
  });
});
