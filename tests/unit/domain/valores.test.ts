// Pruebas de los objetos de valor del dominio (reglas de validación).
import { describe, expect, it } from 'vitest';
import { DomainError } from '../../../src/domain/exceptions/errors';
import { Email, NombrePersona, Password, Username } from '../../../src/domain/valueobjects/usuario-values';
import { Duracion, FechaLanzamiento } from '../../../src/domain/valueobjects/cancion-values';

describe('Email', () => {
  it('recorta y pasa a minúsculas', () => {
    expect(new Email('  ANA@Correo.COM ').value).toBe('ana@correo.com');
  });
  it('rechaza un correo sin dominio completo', () => {
    expect(() => new Email('ana@correo')).toThrow(DomainError);
  });
});

describe('Username', () => {
  it('rechaza menos de 3 caracteres', () => {
    expect(() => new Username('os')).toThrow(DomainError);
  });
  it('acepta letras, números, punto, guion y guion bajo', () => {
    expect(new Username('oscar.m_1').value).toBe('oscar.m_1');
  });
  it('rechaza espacios internos', () => {
    expect(() => new Username('con espacio')).toThrow(DomainError);
  });
});

describe('NombrePersona', () => {
  it('rechaza un nombre vacío', () => {
    expect(() => new NombrePersona('   ')).toThrow(DomainError);
  });
  it('rechaza más de 120 caracteres', () => {
    expect(() => new NombrePersona('a'.repeat(121))).toThrow(DomainError);
  });
  it('acepta 120 caracteres', () => {
    expect(new NombrePersona('a'.repeat(120)).value).toHaveLength(120);
  });
});

describe('Password', () => {
  it('rechaza menos de 6 caracteres', () => {
    expect(() => new Password('12345')).toThrow(DomainError);
  });
  it('no recorta los espacios', () => {
    expect(new Password(' 12345').value).toBe(' 12345');
  });
});

describe('Duracion', () => {
  it('se arma desde minutos y segundos', () => {
    const d = Duracion.desdeMinutosSegundos(5, 54);
    expect(d.segundos).toBe(354);
    expect(d.texto).toBe('5:54');
    expect(d.minutos).toBe(5);
    expect(d.segundosRestantes).toBe(54);
  });
  it('rellena los segundos con cero', () => {
    expect(new Duracion(65).texto).toBe('1:05');
  });
  it('rechaza cero, negativos y decimales', () => {
    expect(() => new Duracion(0)).toThrow(DomainError);
    expect(() => new Duracion(-3)).toThrow(DomainError);
    expect(() => new Duracion(2.5)).toThrow(DomainError);
  });
  it('rechaza minutos y segundos inválidos', () => {
    const msg = 'Los minutos deben ser enteros y los segundos estar entre 0 y 59';
    expect(() => Duracion.desdeMinutosSegundos(3, 75)).toThrow(msg);
    expect(() => Duracion.desdeMinutosSegundos(3, 60)).toThrow(DomainError);
    expect(() => Duracion.desdeMinutosSegundos(NaN, 10)).toThrow(msg);
    expect(() => Duracion.desdeMinutosSegundos(-1, 10)).toThrow(msg);
    // Total cero: se conserva el mensaje original.
    expect(() => Duracion.desdeMinutosSegundos(0, 0)).toThrow('La duración debe ser un número de segundos mayor que 0');
  });
});

describe('FechaLanzamiento', () => {
  // Fecha local (no UTC) para que la prueba no dependa de la zona horaria.
  const hoy = new Date(2026, 11, 2);
  it('acepta hasta un año después de hoy', () => {
    expect(new FechaLanzamiento('2027-12-02', hoy).value).toBe('2027-12-02');
  });
  it('rechaza más de un año en el futuro', () => {
    expect(() => new FechaLanzamiento('2027-12-03', hoy)).toThrow(DomainError);
  });
  it('rechaza fechas imposibles', () => {
    expect(() => new FechaLanzamiento('2026-13-01', hoy)).toThrow(DomainError);
    expect(() => new FechaLanzamiento('2026-02-30', hoy)).toThrow(DomainError);
  });
  it('rechaza un formato distinto de AAAA-MM-DD', () => {
    expect(() => new FechaLanzamiento('02/12/2026', hoy)).toThrow(DomainError);
  });
  it('null y cadena vacía dan valor nulo', () => {
    expect(new FechaLanzamiento(null, hoy).value).toBeNull();
    expect(new FechaLanzamiento('', hoy).value).toBeNull();
  });
});
