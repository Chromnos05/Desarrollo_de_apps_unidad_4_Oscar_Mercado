// Puerto de salida: autenticación contra el servidor. Capa: dominio.
import type { Session } from '../../model/Session';

export interface AuthGateway {
  login(usuario: string, password: string): Promise<Session>;
  registrar(d: { username: string; nombre: string; email: string; password: string }): Promise<Session>;
  /** Pide el código de recuperación; devuelve el mensaje del servidor. */
  solicitarCodigo(email: string): Promise<string>;
  /** Cambia la contraseña con el código recibido; devuelve el mensaje del servidor. */
  restablecer(email: string, codigo: string, nueva: string): Promise<string>;
}
