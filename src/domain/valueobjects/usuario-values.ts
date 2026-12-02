// Objetos de valor del usuario: correo, username, nombre y contraseña. Capa: dominio.
import { MIN_PASSWORD } from '../constants/musica';
import { DomainError } from '../exceptions/errors';

const PATRON_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PATRON_USERNAME = /^[A-Za-z0-9._-]{3,50}$/;
const MAX_NOMBRE = 120;

/** Correo electrónico válido, recortado y en minúsculas. */
export class Email {
  readonly value: string;
  constructor(raw: string) {
    // Se normaliza para que "ANA@x.com" y "ana@x.com" sean la misma cuenta.
    const limpio = (raw ?? '').trim().toLowerCase();
    if (!PATRON_EMAIL.test(limpio)) throw new DomainError('El correo no es válido');
    this.value = limpio;
  }
}

/** Nombre de usuario: 3 a 50 caracteres entre letras, números, punto, guion y guion bajo. */
export class Username {
  readonly value: string;
  constructor(raw: string) {
    const limpio = (raw ?? '').trim();
    if (!PATRON_USERNAME.test(limpio)) {
      throw new DomainError('El usuario debe tener de 3 a 50 caracteres: letras, números, punto, guion o guion bajo');
    }
    this.value = limpio;
  }
}

/** Nombre de la persona: obligatorio, máximo 120 caracteres. */
export class NombrePersona {
  readonly value: string;
  constructor(raw: string) {
    const limpio = (raw ?? '').trim();
    if (limpio.length === 0) throw new DomainError('El nombre es obligatorio');
    if (limpio.length > MAX_NOMBRE) throw new DomainError('El nombre no puede superar 120 caracteres');
    this.value = limpio;
  }
}

/** Contraseña de mínimo 6 caracteres. */
export class Password {
  readonly value: string;
  constructor(raw: string) {
    // No se recorta: los espacios pueden ser parte de la contraseña elegida.
    const valor = raw ?? '';
    if (valor.length < MIN_PASSWORD) {
      throw new DomainError(`La contraseña debe tener mínimo ${MIN_PASSWORD} caracteres`);
    }
    this.value = valor;
  }
}
