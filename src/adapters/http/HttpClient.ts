// Cliente HTTP sobre fetch: URL, cabeceras, tiempo límite y errores de la API. Capa: adaptadores.
import { ApiError, UnauthorizedError } from '../../domain/exceptions/errors';
import type { SessionStore } from '../../domain/ports/out/SessionStore';
import type { ErrorResponse } from '../dto/responses/api-responses';

export interface OpcionesPeticion {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Por defecto true: se envía el token de la sesión. */
  auth?: boolean;
  query?: Record<string, string | number>;
  /** true: un 401 significa "contraseña actual incorrecta", no sesión vencida. */
  credencialEn401?: boolean;
}

const MENSAJE_RED = 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';
const MENSAJE_TIEMPO = 'El servidor está tardando en responder; puede estar despertando. Intenta de nuevo.';
const MENSAJE_INESPERADO = 'El servidor respondió algo inesperado. Intenta de nuevo.';

/** Mensaje local para cuando el cuerpo de error no trae `mensaje`. */
function mensajeLocal(estado: number): string {
  if (estado >= 500) return 'El servidor tuvo un problema. Intenta más tarde.';
  switch (estado) {
    case 400: return 'Revisa los datos enviados';
    case 401: return 'Tu sesión expiró. Inicia sesión de nuevo.';
    case 403: return 'No tienes permiso para esta acción';
    case 404: return 'No se encontró lo que buscas';
    case 409: return 'Ese dato ya existe';
    default: return 'No se pudo completar la operación';
  }
}

export class HttpClient {
  private readonly base: string;

  constructor(
    baseUrl: string,
    private readonly sesiones: SessionStore,
    private readonly onUnauthorized: () => void,
    private readonly timeoutMs = 60_000,
    private readonly fetchFn: typeof fetch = (...a) => fetch(...a),
  ) {
    this.base = baseUrl.replace(/\/+$/, '');
  }

  /**
   * Hace la petición y devuelve el cuerpo JSON (o undefined si no hay).
   * Los fallos salen como ApiError; status 0 indica red o tiempo agotado.
   */
  async request<T>(path: string, opciones: OpcionesPeticion = {}): Promise<T> {
    const { method = 'GET', body, auth = true, query, credencialEn401 = false } = opciones;

    let url = this.base + path;
    if (query) url += '?' + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString();

    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const token = auth ? this.sesiones.get()?.token : undefined;
    if (token) headers.Authorization = `Bearer ${token}`;

    // El temporizador se cancela siempre para no dejar timers vivos.
    const control = new AbortController();
    let agotado = false;
    const temporizador = setTimeout(() => { agotado = true; control.abort(); }, this.timeoutMs);

    let respuesta: Response;
    try {
      respuesta = await this.fetchFn(url, {
        method, headers, signal: control.signal,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      // Solo es "tiempo agotado" si el aborto lo provocamos nosotros.
      throw new ApiError(agotado ? MENSAJE_TIEMPO : MENSAJE_RED, 0);
    } finally {
      clearTimeout(temporizador);
    }

    if (!respuesta.ok) {
      if (respuesta.status === 401 && auth && !credencialEn401) {
        await this.cerrarSesionVencida(token);
        throw new UnauthorizedError();
      }
      // Un 401 en ruta pública o con credencialEn401 es un error de credenciales, no sesión vencida.
      throw new ApiError(await this.leerMensaje(respuesta), respuesta.status);
    }
    if (respuesta.status === 204) return undefined as T;
    const texto = await respuesta.text();
    if (!texto) return undefined as T;
    try {
      return JSON.parse(texto) as T;
    } catch {
      // Un 2xx con HTML u otro texto (por ejemplo, una página de un proxy) no debe salir como SyntaxError.
      throw new ApiError(MENSAJE_INESPERADO, respuesta.status);
    }
  }

  /**
   * Cierra la sesión por un 401, pero solo si sigue siendo la misma con la que
   * se hizo la petición. Un 401 tardío de un token viejo no debe borrar la
   * sesión nueva que el usuario inició mientras tanto.
   */
  private async cerrarSesionVencida(tokenUsado: string | undefined): Promise<void> {
    if (this.sesiones.get()?.token !== tokenUsado) return;
    await this.sesiones.clear();
    this.onUnauthorized();
  }

  /** Lee `mensaje` del cuerpo de error; si no sirve, usa el texto local. */
  private async leerMensaje(respuesta: Response): Promise<string> {
    try {
      const cuerpo = JSON.parse(await respuesta.text()) as Partial<ErrorResponse> | null;
      if (typeof cuerpo?.mensaje === 'string' && cuerpo.mensaje.trim() !== '') return cuerpo.mensaje;
    } catch {
      // Cuerpo vacío o que no es JSON: se usa el mensaje local.
    }
    return mensajeLocal(respuesta.status);
  }
}
