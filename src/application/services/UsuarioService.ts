// Caso de uso del perfil: datos propios, contraseña, cuenta y reportes de usuarios. Capa: aplicación.
import { DomainError } from '../../domain/exceptions/errors';
import type { SessionStore } from '../../domain/ports/out/SessionStore';
import type { UsuarioGateway } from '../../domain/ports/out/UsuarioGateway';
import { NombrePersona, Password, Username } from '../../domain/valueobjects/usuario-values';
import type { ActualizarPerfilCommand, CambiarPasswordCommand } from '../dto/commands/usuario-commands';
import type { ReporteNombreQuery, ReporteUsernameQuery } from '../dto/queries/queries';
import type { UsuarioResponse } from '../dto/responses/responses';
import { toUsuarioResponse } from '../mapper/respuestas';
import type { UsuarioUseCases } from '../ports/in/use-cases';

export class UsuarioService implements UsuarioUseCases {
  constructor(
    private readonly gateway: UsuarioGateway,
    private readonly sesiones: SessionStore,
  ) {}

  async miPerfil(): Promise<UsuarioResponse> {
    return toUsuarioResponse(await this.gateway.miPerfil());
  }

  /** Actualiza el perfil en el servidor y en la sesión guardada. */
  async actualizarPerfil(c: ActualizarPerfilCommand): Promise<UsuarioResponse> {
    const username = new Username(c.username);
    const nombre = new NombrePersona(c.nombre);
    const usuario = await this.gateway.actualizarPerfil(username.value, nombre.value);
    // La sesión guardada alimenta el saludo de Inicio: se mantiene al día sin pedir otro login.
    const sesion = this.sesiones.get();
    if (sesion) {
      await this.sesiones.save({
        ...sesion,
        usuario: { ...sesion.usuario, username: usuario.username.value, nombre: usuario.nombre.value },
      });
    }
    return toUsuarioResponse(usuario);
  }

  async cambiarPassword(c: CambiarPasswordCommand): Promise<string> {
    if ((c.actual ?? '') === '') throw new DomainError('Escribe tu contraseña actual');
    const nueva = new Password(c.nueva);
    if (c.confirmacion !== c.nueva) throw new DomainError('Las contraseñas no coinciden');
    // Cambiarla por la misma no aporta nada y suele ser un error de tecleo.
    if (c.nueva === c.actual) throw new DomainError('La nueva contraseña debe ser distinta de la actual');
    return this.gateway.cambiarPassword(c.actual, nueva.value);
  }

  /** Borra la cuenta en el servidor y cierra la sesión local. */
  async eliminarCuenta(): Promise<string> {
    const mensaje = await this.gateway.eliminarCuenta();
    await this.sesiones.clear();
    return mensaje;
  }

  async listar(): Promise<UsuarioResponse[]> {
    return (await this.gateway.listar()).map(toUsuarioResponse);
  }

  async reportePorUsername(q: ReporteUsernameQuery): Promise<UsuarioResponse[]> {
    const valor = (q.valor ?? '').trim();
    if (valor === '') throw new DomainError('Escribe el usuario que quieres buscar');
    return (await this.gateway.porUsername(valor)).map(toUsuarioResponse);
  }

  async reportePorNombre(q: ReporteNombreQuery): Promise<UsuarioResponse[]> {
    const prefijo = (q.prefijo ?? '').trim();
    if (prefijo === '') throw new DomainError('Escribe el inicio del nombre que quieres buscar');
    return (await this.gateway.porNombre(prefijo)).map(toUsuarioResponse);
  }
}
