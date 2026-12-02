// Pruebas del control de acceso a las pantallas (capa entrypoint/gui). No monta la interfaz.
import { describe, expect, it } from 'vitest';
import { destinoSeguro, resolverAcceso } from '../../../src/entrypoint/gui/acceso';

describe('destinoSeguro', () => {
  it('acepta rutas internas', () => {
    expect(destinoSeguro('/tabs/perfil')).toBe('/tabs/perfil');
  });

  it('rechaza rutas que salen de la app o no son texto', () => {
    expect(destinoSeguro('//evil.com')).toBe('/tabs/inicio');
    expect(destinoSeguro('https://evil.com')).toBe('/tabs/inicio');
    expect(destinoSeguro(['x'])).toBe('/tabs/inicio');
    expect(destinoSeguro(undefined)).toBe('/tabs/inicio');
  });
});

describe('resolverAcceso', () => {
  it('manda al login a quien entra a una ruta privada sin sesión', () => {
    expect(resolverAcceso({ path: '/tabs/canciones', meta: {} }, false)).toEqual({
      path: '/login',
      query: { redirect: '/tabs/canciones' },
    });
  });

  it('deja pasar las rutas públicas sin sesión', () => {
    expect(resolverAcceso({ path: '/registro', meta: { publica: true } }, false)).toBe(true);
  });

  it('deja pasar las rutas privadas con sesión', () => {
    expect(resolverAcceso({ path: '/tabs/canciones', meta: {} }, true)).toBe(true);
  });
});
