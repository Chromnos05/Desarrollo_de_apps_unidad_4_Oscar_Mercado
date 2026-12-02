// Adaptador HTTP del puerto AuthGateway: login, registro y recuperación de contraseña. Capa: adaptadores.
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import type { Session } from '../../domain/model/Session';
import type { LoginRequest, RecuperarRequest, RegistroRequest, RestablecerRequest } from '../dto/requests/api-requests';
import type { MensajeApi, SesionApi } from '../dto/responses/api-responses';
import { sesionDesdeApi } from '../mapper/api-mapper';
import type { HttpClient } from './HttpClient';

/** Todas las rutas de /auth son públicas: no llevan token. */
export class AuthHttpAdapter implements AuthGateway {
  constructor(private readonly http: HttpClient) {}

  async login(usuario: string, password: string): Promise<Session> {
    const body: LoginRequest = { usuario, password };
    return sesionDesdeApi(await this.http.request<SesionApi>('/auth/login', { method: 'POST', body, auth: false }));
  }

  async registrar(d: RegistroRequest): Promise<Session> {
    return sesionDesdeApi(await this.http.request<SesionApi>('/auth/registro', { method: 'POST', body: d, auth: false }));
  }

  async solicitarCodigo(email: string): Promise<string> {
    const body: RecuperarRequest = { email };
    return (await this.http.request<MensajeApi>('/auth/recuperar', { method: 'POST', body, auth: false })).mensaje;
  }

  async restablecer(email: string, codigo: string, nueva: string): Promise<string> {
    const body: RestablecerRequest = { email, codigo, nuevaPassword: nueva };
    return (await this.http.request<MensajeApi>('/auth/restablecer', { method: 'POST', body, auth: false })).mensaje;
  }
}
