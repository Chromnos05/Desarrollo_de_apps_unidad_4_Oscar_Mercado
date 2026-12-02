// Adaptador HTTP del puerto UsuarioGateway: perfil propio y consulta de usuarios. Capa: adaptadores.
import type { UsuarioGateway } from '../../domain/ports/out/UsuarioGateway';
import type { Usuario } from '../../domain/model/Usuario';
import type { CambiarPasswordRequest, PerfilRequest } from '../dto/requests/api-requests';
import type { MensajeApi, UsuarioApi } from '../dto/responses/api-responses';
import { usuarioDesdeApi } from '../mapper/api-mapper';
import type { HttpClient } from './HttpClient';

export class UsuarioHttpAdapter implements UsuarioGateway {
  constructor(private readonly http: HttpClient) {}

  async miPerfil(): Promise<Usuario> {
    return usuarioDesdeApi(await this.http.request<UsuarioApi>('/usuarios/me', { method: 'GET' }));
  }

  async actualizarPerfil(username: string, nombre: string): Promise<Usuario> {
    const body: PerfilRequest = { username, nombre };
    return usuarioDesdeApi(await this.http.request<UsuarioApi>('/usuarios/me', { method: 'PUT', body }));
  }

  /** Un 401 aquí es "contraseña actual incorrecta": no debe cerrar la sesión. */
  async cambiarPassword(actual: string, nueva: string): Promise<string> {
    const body: CambiarPasswordRequest = { passwordActual: actual, nuevaPassword: nueva };
    return (await this.http.request<MensajeApi>('/usuarios/me/password', { method: 'PUT', body, credencialEn401: true })).mensaje;
  }

  async eliminarCuenta(): Promise<string> {
    return (await this.http.request<MensajeApi>('/usuarios/me', { method: 'DELETE' })).mensaje;
  }

  async listar(): Promise<Usuario[]> {
    return (await this.http.request<UsuarioApi[]>('/usuarios', { method: 'GET' })).map(usuarioDesdeApi);
  }

  async porUsername(valor: string): Promise<Usuario[]> {
    return this.buscar('/usuarios/reportes/username', { valor });
  }

  async porNombre(prefijo: string): Promise<Usuario[]> {
    return this.buscar('/usuarios/reportes/nombre', { prefijo });
  }

  private async buscar(path: string, query: Record<string, string>): Promise<Usuario[]> {
    return (await this.http.request<UsuarioApi[]>(path, { method: 'GET', query })).map(usuarioDesdeApi);
  }
}
