// Pruebas del cliente HTTP con un fetch falso y una sesión en memoria. Capa: adaptadores.
import { describe, expect, it, vi } from 'vitest';
import { HttpClient } from '../../../src/adapters/http/HttpClient';
import { ApiError, UnauthorizedError } from '../../../src/domain/exceptions/errors';
import type { Session } from '../../../src/domain/model/Session';
import type { SessionStore } from '../../../src/domain/ports/out/SessionStore';

function sesionCon(token: string): Session {
  return { token, expiresAt: Date.now() + 3_600_000, usuario: { id: 1, username: 'ana', nombre: 'Ana', email: 'ana@correo.com' } };
}

/** Almacén de sesión mínimo en memoria. */
class SesionEnMemoria implements SessionStore {
  constructor(public actual: Session | null = null) {}
  async load() {}
  get() { return this.actual; }
  async save(s: Session) { this.actual = s; }
  async clear() { this.actual = null; }
}

const json = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json' } });

function armar(fetchFn: typeof fetch, sesion: Session | null = sesionCon('tok-1'), timeoutMs = 60_000) {
  const sesiones = new SesionEnMemoria(sesion);
  const onUnauthorized = vi.fn();
  const http = new HttpClient('https://x/api', sesiones, onUnauthorized, timeoutMs, fetchFn);
  return { http, sesiones, onUnauthorized };
}

function cabecera(llamada: unknown[], nombre: string): string | null {
  return new Headers((llamada[1] as RequestInit).headers).get(nombre);
}

/** Espera a que la promesa falle y devuelve el error (la prueba falla si no lo hace). */
async function fallo(p: Promise<unknown>): Promise<ApiError> {
  try { await p; } catch (e) { return e as ApiError; }
  throw new Error('La petición debía fallar');
}

describe('HttpClient: cabeceras y URL', () => {
  it('envía Bearer en peticiones protegidas con sesión', async () => {
    const fetchFn = vi.fn(async (_url: string, _init?: RequestInit) => json(200, { ok: true }));
    const { http } = armar(fetchFn as unknown as typeof fetch);
    await http.request('/canciones');
    expect(cabecera(fetchFn.mock.calls[0] as unknown[], 'Authorization')).toBe('Bearer tok-1');
    expect(cabecera(fetchFn.mock.calls[0] as unknown[], 'Accept')).toBe('application/json');
    expect(cabecera(fetchFn.mock.calls[0] as unknown[], 'Content-Type')).toBeNull();
  });

  it('no envía Authorization con auth: false aunque haya sesión', async () => {
    const fetchFn = vi.fn(async (_url: string, _init?: RequestInit) => json(200, {}));
    const { http } = armar(fetchFn as unknown as typeof fetch);
    await http.request('/auth/login', { method: 'POST', body: { a: 1 }, auth: false });
    expect(cabecera(fetchFn.mock.calls[0] as unknown[], 'Authorization')).toBeNull();
    expect(cabecera(fetchFn.mock.calls[0] as unknown[], 'Content-Type')).toBe('application/json');
    expect((fetchFn.mock.calls[0][1] as RequestInit).body).toBe('{"a":1}');
  });

  it('quita la barra final de la base y arma la consulta', async () => {
    const fetchFn = vi.fn(async (_url: string, _init?: RequestInit) => json(200, []));
    const sesiones = new SesionEnMemoria(sesionCon('tok-1'));
    const http = new HttpClient('https://x/api/', sesiones, vi.fn(), 60_000, fetchFn as unknown as typeof fetch);
    await http.request('/canciones/reportes/duracion', { query: { min: 180, max: 300 } });
    expect(fetchFn.mock.calls[0][0]).toBe('https://x/api/canciones/reportes/duracion?min=180&max=300');
  });

  it('devuelve undefined con 204 o cuerpo vacío', async () => {
    const { http } = armar((async () => new Response(null, { status: 204 })) as typeof fetch);
    expect(await http.request('/canciones/1', { method: 'DELETE' })).toBeUndefined();
    const vacio = armar((async () => new Response('', { status: 200 })) as typeof fetch);
    expect(await vacio.http.request('/x')).toBeUndefined();
  });
});

describe('HttpClient: sesión vencida (401)', () => {
  it('limpia la sesión, avisa una vez y rechaza con UnauthorizedError', async () => {
    const { http, sesiones, onUnauthorized } = armar((async () => json(401, { estado: 401, error: 'Unauthorized', mensaje: 'Token inválido' })) as typeof fetch);
    await expect(http.request('/canciones')).rejects.toBeInstanceOf(UnauthorizedError);
    expect(sesiones.get()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('un 401 tardío no borra una sesión más nueva ni avisa', async () => {
    let soltar!: () => void;
    const espera = new Promise<void>((r) => { soltar = r; });
    const fetchFn = (async () => { await espera; return json(401, {}); }) as typeof fetch;
    const { http, sesiones, onUnauthorized } = armar(fetchFn);
    const resultado = expect(http.request('/canciones')).rejects.toBeInstanceOf(UnauthorizedError);
    await sesiones.save(sesionCon('tok-2'));
    soltar();
    await resultado;
    expect(sesiones.get()?.token).toBe('tok-2');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('con credencialEn401 conserva la sesión y usa el mensaje del backend', async () => {
    const { http, sesiones, onUnauthorized } = armar((async () => json(401, { estado: 401, error: 'Unauthorized', mensaje: 'La contraseña actual no es correcta' })) as typeof fetch);
    const error = await fallo(http.request('/usuarios/me/password', { method: 'PUT', body: {}, credencialEn401: true }));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).not.toBeInstanceOf(UnauthorizedError);
    expect(error.status).toBe(401);
    expect(error.message).toBe('La contraseña actual no es correcta');
    expect(sesiones.get()?.token).toBe('tok-1');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('en ruta pública el 401 muestra el mensaje del backend sin efectos en la sesión', async () => {
    const { http, sesiones, onUnauthorized } = armar((async () => json(401, { estado: 401, error: 'Unauthorized', mensaje: 'Correo/usuario o contraseña incorrectos' })) as typeof fetch);
    const error = await fallo(http.request('/auth/login', { method: 'POST', body: {}, auth: false }));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).not.toBeInstanceOf(UnauthorizedError);
    expect(error.message).toBe('Correo/usuario o contraseña incorrectos');
    expect(sesiones.get()?.token).toBe('tok-1');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});

describe('HttpClient: otros errores', () => {
  it('403 conserva la sesión', async () => {
    const { http, sesiones, onUnauthorized } = armar((async () => json(403, {})) as typeof fetch);
    const error = await fallo(http.request('/x'));
    expect(error.status).toBe(403);
    expect(error.message).toBe('No tienes permiso para esta acción');
    expect(sesiones.get()?.token).toBe('tok-1');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('400 usa el mensaje del cuerpo', async () => {
    const { http } = armar((async () => json(400, { estado: 400, error: 'Bad Request', mensaje: 'El ritmo es obligatorio' })) as typeof fetch);
    const error = await fallo(http.request('/canciones', { method: 'POST', body: {} }));
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('El ritmo es obligatorio');
  });

  it('500 sin JSON usa el mensaje local', async () => {
    const { http } = armar((async () => new Response('<html>boom</html>', { status: 500 })) as typeof fetch);
    const error = await fallo(http.request('/x'));
    expect(error.status).toBe(500);
    expect(error.message).toBe('El servidor tuvo un problema. Intenta más tarde.');
  });

  it('404 y 409 usan sus mensajes locales', async () => {
    const a = armar((async () => json(404, {})) as typeof fetch);
    expect((await fallo(a.http.request('/x'))).message).toBe('No se encontró lo que buscas');
    const b = armar((async () => json(409, {})) as typeof fetch);
    expect((await fallo(b.http.request('/x'))).message).toBe('Ese dato ya existe');
  });

  it('el tiempo agotado produce el mensaje de espera', async () => {
    const colgado = ((_url: string, init: RequestInit) => new Promise((_res, rej) => {
      init.signal?.addEventListener('abort', () => rej(new DOMException('abortado', 'AbortError')));
    })) as unknown as typeof fetch;
    const { http } = armar(colgado, sesionCon('tok-1'), 20);
    const error = await fallo(http.request('/x'));
    expect(error.status).toBe(0);
    expect(error.message).toBe('El servidor está tardando en responder; puede estar despertando. Intenta de nuevo.');
  });

  it('un fallo de red produce el mensaje de conexión', async () => {
    const { http } = armar((async () => { throw new TypeError('Failed to fetch'); }) as typeof fetch);
    const error = await fallo(http.request('/x'));
    expect(error.status).toBe(0);
    expect(error.message).toBe('No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.');
  });
});

describe('HttpClient: respuestas que no son JSON', () => {
  it('un 2xx con cuerpo que no es JSON lanza ApiError con mensaje amable', async () => {
    const { http } = armar((async () => new Response('<html>Bad gateway</html>', { status: 200 })) as typeof fetch);
    const error = await fallo(http.request('/x'));
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(200);
    expect(error.message).toBe('El servidor respondió algo inesperado. Intenta de nuevo.');
  });
});
