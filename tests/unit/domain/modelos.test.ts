// Pruebas de los modelos del dominio: Cancion, Usuario y Session.
import { describe, expect, it } from 'vitest';
import { DomainError } from '../../../src/domain/exceptions/errors';
import { Cancion } from '../../../src/domain/model/Cancion';
import { Usuario } from '../../../src/domain/model/Usuario';
import { sesionVigente, type Session } from '../../../src/domain/model/Session';

describe('Cancion', () => {
  it('recorta el nombre y vuelve nulo un texto opcional vacío', () => {
    const c = new Cancion({ id: null, nombre: '  Hey ', ritmo: 'Rock', duracion: 200, album: '  ' });
    expect(c.nombre).toBe('Hey');
    expect(c.album).toBeNull();
  });
  it('conserva un ritmo fuera de la lista', () => {
    expect(new Cancion({ id: 1, nombre: 'A', ritmo: 'Bolero', duracion: 60 }).ritmo).toBe('Bolero');
  });
  it('rechaza un ritmo vacío', () => {
    expect(() => new Cancion({ id: null, nombre: 'A', ritmo: '  ', duracion: 60 })).toThrow(DomainError);
  });
  it('rechaza un nombre vacío', () => {
    expect(() => new Cancion({ id: null, nombre: ' ', ritmo: 'Pop', duracion: 60 })).toThrow(DomainError);
  });
  it('rechaza la posición 0 y acepta null', () => {
    expect(() => new Cancion({ id: null, nombre: 'A', ritmo: 'Pop', duracion: 60, posicionEnAlbum: 0 })).toThrow(DomainError);
    expect(new Cancion({ id: null, nombre: 'A', ritmo: 'Pop', duracion: 60, posicionEnAlbum: null }).posicionEnAlbum).toBeNull();
  });
  it('se construye con todos los opcionales en null', () => {
    const c = new Cancion({
      id: null, nombre: 'A', ritmo: 'Pop', duracion: 60, album: null, posicionEnAlbum: null,
      banda: null, interprete: null, autor: null, fechaLanzamiento: null,
    });
    expect(c.banda).toBeNull();
    expect(c.interprete).toBeNull();
    expect(c.autor).toBeNull();
    expect(c.fechaLanzamiento.value).toBeNull();
    expect(c.duracion.texto).toBe('1:00');
  });
  it('valida la fecha contra la fecha de referencia', () => {
    const hoy = new Date(2026, 11, 2);
    expect(() => new Cancion({ id: null, nombre: 'A', ritmo: 'Pop', duracion: 60, fechaLanzamiento: '2027-12-03' }, hoy)).toThrow(DomainError);
  });
});

describe('Usuario', () => {
  it('normaliza sus campos con los objetos de valor', () => {
    const u = new Usuario(7, ' oscar ', ' Oscar M ', 'OSCAR@Correo.com');
    expect(u.id).toBe(7);
    expect(u.username.value).toBe('oscar');
    expect(u.nombre.value).toBe('Oscar M');
    expect(u.email.value).toBe('oscar@correo.com');
  });
});

describe('sesionVigente', () => {
  const usuario = { id: 1, username: 'ana', nombre: 'Ana', email: 'ana@x.com' };
  const ahora = 1_000_000;
  const con = (expiresAt: number): Session => ({ token: 't', expiresAt, usuario });
  it('es falsa sin sesión', () => {
    expect(sesionVigente(null, ahora)).toBe(false);
  });
  it('es falsa si venció hace 1 ms', () => {
    expect(sesionVigente(con(ahora - 1), ahora)).toBe(false);
  });
  it('es verdadera si vence en el futuro', () => {
    expect(sesionVigente(con(ahora + 1), ahora)).toBe(true);
  });
});
