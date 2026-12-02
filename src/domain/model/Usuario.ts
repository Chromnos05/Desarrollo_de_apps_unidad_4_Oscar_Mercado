// Entidad Usuario: datos públicos de una persona registrada. Capa: dominio.
import { Email, NombrePersona, Username } from '../valueobjects/usuario-values';

export class Usuario {
  readonly id: number;
  readonly username: Username;
  readonly nombre: NombrePersona;
  readonly email: Email;

  constructor(id: number, username: string, nombre: string, email: string) {
    this.id = id;
    this.username = new Username(username);
    this.nombre = new NombrePersona(nombre);
    this.email = new Email(email);
  }
}
