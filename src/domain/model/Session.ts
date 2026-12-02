// Sesión del usuario autenticado y su regla de vigencia. Capa: dominio.

export interface SesionUsuario {
  id: number;
  username: string;
  nombre: string;
  email: string;
}

export interface Session {
  token: string;
  /** Instante de vencimiento, en milisegundos desde 1970. */
  expiresAt: number;
  usuario: SesionUsuario;
}

/**
 * Indica si hay una sesión que todavía no venció.
 * @param ahora Instante actual en ms (se inyecta para poder probar).
 */
export function sesionVigente(s: Session | null, ahora: number = Date.now()): s is Session {
  return s !== null && s.expiresAt > ahora;
}
