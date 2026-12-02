// Errores del dominio y de la API. Capa: dominio.

/** Se lanza cuando un dato incumple una regla de negocio. */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

/** Error devuelto por el servidor, con su código HTTP. */
export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

/** El servidor rechazó el token: la sesión venció o no es válida. */
export class UnauthorizedError extends ApiError {
  constructor(message = 'Tu sesión expiró. Inicia sesión de nuevo.') {
    super(message, 401);
    this.name = 'UnauthorizedError';
  }
}
