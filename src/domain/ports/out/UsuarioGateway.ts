// Puerto de salida: acceso a los usuarios y al perfil propio. Capa: dominio.
import type { Usuario } from '../../model/Usuario';

export interface UsuarioGateway {
  miPerfil(): Promise<Usuario>;
  actualizarPerfil(username: string, nombre: string): Promise<Usuario>;
  cambiarPassword(actual: string, nueva: string): Promise<string>;
  eliminarCuenta(): Promise<string>;
  listar(): Promise<Usuario[]>;
  porUsername(valor: string): Promise<Usuario[]>;
  porNombre(prefijo: string): Promise<Usuario[]>;
}
