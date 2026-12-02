// Pruebas de los adaptadores HTTP con un HttpClient falso que registra las llamadas. Capa: adaptadores.
import { describe, expect, it } from 'vitest';
import type { HttpClient, OpcionesPeticion } from '../../../src/adapters/http/HttpClient';
import { AuthHttpAdapter } from '../../../src/adapters/http/AuthHttpAdapter';
import { CancionHttpAdapter } from '../../../src/adapters/http/CancionHttpAdapter';
import { UsuarioHttpAdapter } from '../../../src/adapters/http/UsuarioHttpAdapter';
import type { CancionApi, UsuarioApi } from '../../../src/adapters/dto/responses/api-responses';
import { Cancion } from '../../../src/domain/model/Cancion';

type Llamada = { path: string; opciones: OpcionesPeticion | undefined };

/** HttpClient falso: guarda (path, opciones) y responde con lo que se le indique. */
function falso(respuesta: unknown) {
  const llamadas: Llamada[] = [];
  const http = { request: async (path: string, opciones?: OpcionesPeticion) => { llamadas.push({ path, opciones }); return respuesta; } };
  return { http: http as unknown as HttpClient, llamadas };
}

const USUARIO: UsuarioApi = { id: 3, username: 'ana', nombre: 'Ana Pérez', email: 'ana@correo.com' };
const CANCION: CancionApi = {
  id: 7, nombre: 'Hey Jude', ritmo: 'Rock', duracion: 431, album: null, posicionEnAlbum: null,
  banda: 'The Beatles', interprete: null, autor: null, fechaLanzamiento: '1968-08-26',
};

describe('AuthHttpAdapter', () => {
  const sesionApi = { token: 'basura', usuario: USUARIO };

  it('login: POST /auth/login sin token', async () => {
    const { http, llamadas } = falso(sesionApi);
    const sesion = await new AuthHttpAdapter(http).login('ana', 'secreta1');
    expect(llamadas[0]).toEqual({ path: '/auth/login', opciones: { method: 'POST', body: { usuario: 'ana', password: 'secreta1' }, auth: false } });
    expect(sesion.usuario.username).toBe('ana');
  });

  it('registrar: POST /auth/registro sin token', async () => {
    const { http, llamadas } = falso(sesionApi);
    const datos = { username: 'ana', nombre: 'Ana Pérez', email: 'ana@correo.com', password: 'secreta1' };
    await new AuthHttpAdapter(http).registrar(datos);
    expect(llamadas[0]).toEqual({ path: '/auth/registro', opciones: { method: 'POST', body: datos, auth: false } });
  });

  it('solicitarCodigo y restablecer devuelven el mensaje del servidor', async () => {
    const { http, llamadas } = falso({ mensaje: 'Listo' });
    const adaptador = new AuthHttpAdapter(http);
    expect(await adaptador.solicitarCodigo('ana@correo.com')).toBe('Listo');
    expect(await adaptador.restablecer('ana@correo.com', '123456', 'nueva123')).toBe('Listo');
    expect(llamadas[0]).toEqual({ path: '/auth/recuperar', opciones: { method: 'POST', body: { email: 'ana@correo.com' }, auth: false } });
    expect(llamadas[1]).toEqual({
      path: '/auth/restablecer',
      opciones: { method: 'POST', body: { email: 'ana@correo.com', codigo: '123456', nuevaPassword: 'nueva123' }, auth: false },
    });
  });
});

describe('CancionHttpAdapter', () => {
  it('listar y obtener devuelven canciones del dominio', async () => {
    const { http, llamadas } = falso([CANCION]);
    const adaptador = new CancionHttpAdapter(http);
    const lista = await adaptador.listar();
    expect(lista[0]).toBeInstanceOf(Cancion);
    expect(llamadas[0]).toEqual({ path: '/canciones', opciones: { method: 'GET' } });

    const { http: http2, llamadas: llamadas2 } = falso(CANCION);
    expect((await new CancionHttpAdapter(http2).obtener(7)).nombre).toBe('Hey Jude');
    expect(llamadas2[0].path).toBe('/canciones/7');
    expect(llamadas2[0].opciones?.method).toBe('GET');
  });

  it('crear: POST /canciones con el cuerpo sin id', async () => {
    const { http, llamadas } = falso(CANCION);
    const nueva = new Cancion({ id: null, nombre: 'Hey Jude', ritmo: 'Rock', duracion: 431, banda: 'The Beatles', fechaLanzamiento: '1968-08-26' });
    const creada = await new CancionHttpAdapter(http).crear(nueva);
    expect(llamadas[0].path).toBe('/canciones');
    expect(llamadas[0].opciones?.method).toBe('POST');
    expect(llamadas[0].opciones?.body).not.toHaveProperty('id');
    expect(creada.id).toBe(7);
  });

  it('actualizar la canción 7: PUT /canciones/7 sin id en el cuerpo', async () => {
    const { http, llamadas } = falso(CANCION);
    await new CancionHttpAdapter(http).actualizar(new Cancion({ id: 7, nombre: 'Hey Jude', ritmo: 'Rock', duracion: 431 }));
    expect(llamadas[0].path).toBe('/canciones/7');
    expect(llamadas[0].opciones?.method).toBe('PUT');
    expect(llamadas[0].opciones?.body).not.toHaveProperty('id');
  });

  it('eliminar: DELETE /canciones/{id} y devuelve el mensaje', async () => {
    const { http, llamadas } = falso({ mensaje: 'Canción eliminada' });
    expect(await new CancionHttpAdapter(http).eliminar(7)).toBe('Canción eliminada');
    expect(llamadas[0]).toEqual({ path: '/canciones/7', opciones: { method: 'DELETE' } });
  });

  it('porFechas: GET /canciones/reportes/fechas con desde y hasta', async () => {
    const { http, llamadas } = falso([CANCION]);
    await new CancionHttpAdapter(http).porFechas('2000-01-01', '2010-12-31');
    expect(llamadas[0]).toEqual({
      path: '/canciones/reportes/fechas',
      opciones: { method: 'GET', query: { desde: '2000-01-01', hasta: '2010-12-31' } },
    });
  });

  it('porRitmo y porDuracion arman su query', async () => {
    const { http, llamadas } = falso([]);
    const adaptador = new CancionHttpAdapter(http);
    await adaptador.porRitmo('Rock');
    await adaptador.porDuracion(120, 300);
    expect(llamadas[0]).toEqual({ path: '/canciones/reportes/ritmo', opciones: { method: 'GET', query: { ritmo: 'Rock' } } });
    expect(llamadas[1]).toEqual({ path: '/canciones/reportes/duracion', opciones: { method: 'GET', query: { min: 120, max: 300 } } });
  });
});

describe('UsuarioHttpAdapter', () => {
  it('miPerfil y listar usan GET', async () => {
    const { http, llamadas } = falso(USUARIO);
    expect((await new UsuarioHttpAdapter(http).miPerfil()).username.value).toBe('ana');
    expect(llamadas[0]).toEqual({ path: '/usuarios/me', opciones: { method: 'GET' } });

    const { http: http2, llamadas: llamadas2 } = falso([USUARIO]);
    expect(await new UsuarioHttpAdapter(http2).listar()).toHaveLength(1);
    expect(llamadas2[0]).toEqual({ path: '/usuarios', opciones: { method: 'GET' } });
  });

  it('actualizarPerfil: PUT /usuarios/me con username y nombre', async () => {
    const { http, llamadas } = falso(USUARIO);
    await new UsuarioHttpAdapter(http).actualizarPerfil('ana', 'Ana Pérez');
    expect(llamadas[0]).toEqual({ path: '/usuarios/me', opciones: { method: 'PUT', body: { username: 'ana', nombre: 'Ana Pérez' } } });
  });

  it('cambiarPassword: PUT /usuarios/me/password con credencialEn401', async () => {
    const { http, llamadas } = falso({ mensaje: 'Contraseña actualizada' });
    const mensaje = await new UsuarioHttpAdapter(http).cambiarPassword('vieja123', 'nueva123');
    expect(mensaje).toBe('Contraseña actualizada');
    expect(llamadas[0]).toEqual({
      path: '/usuarios/me/password',
      opciones: { method: 'PUT', body: { passwordActual: 'vieja123', nuevaPassword: 'nueva123' }, credencialEn401: true },
    });
  });

  it('eliminarCuenta: DELETE /usuarios/me y devuelve el mensaje', async () => {
    const { http, llamadas } = falso({ mensaje: 'Cuenta eliminada' });
    expect(await new UsuarioHttpAdapter(http).eliminarCuenta()).toBe('Cuenta eliminada');
    expect(llamadas[0]).toEqual({ path: '/usuarios/me', opciones: { method: 'DELETE' } });
  });

  it('porUsername(ana) usa query valor y porNombre usa prefijo', async () => {
    const { http, llamadas } = falso([USUARIO]);
    const adaptador = new UsuarioHttpAdapter(http);
    await adaptador.porUsername('ana');
    await adaptador.porNombre('An');
    expect(llamadas[0]).toEqual({ path: '/usuarios/reportes/username', opciones: { method: 'GET', query: { valor: 'ana' } } });
    expect(llamadas[1]).toEqual({ path: '/usuarios/reportes/nombre', opciones: { method: 'GET', query: { prefijo: 'An' } } });
  });
});
