// Pruebas del caso de uso de autenticación (AuthService) con dobles en memoria.
import { describe, expect, it } from 'vitest';
import { AuthService } from '../../../src/application/services/AuthService';
import { DomainError } from '../../../src/domain/exceptions/errors';
import { FakeAuthGateway, FakeBiometria, memoria, sesionDe } from './fakes';

function armar(opts: { sesion?: ReturnType<typeof sesionDe> | null; huella?: FakeBiometria } = {}) {
  const gateway = new FakeAuthGateway();
  const store = memoria(opts.sesion ?? null);
  const servicio = new AuthService(gateway, store, opts.huella ?? new FakeBiometria());
  return { gateway, store, servicio };
}

const registroValido = {
  nombre: 'Ana Pérez', username: 'ana', email: 'ana@correo.com', password: 'secreto1', confirmacion: 'secreto1',
};

describe('AuthService.iniciarSesion', () => {
  it('guarda la sesión y la respuesta no trae el token', async () => {
    const { servicio, store } = armar();
    const r = await servicio.iniciarSesion({ usuario: 'ana', password: 'secreto1' });
    expect(store.get()?.token).toBe('token-secreto');
    expect('token' in r).toBe(false);
    expect(r.usuario.username).toBe('ana');
  });

  it('rechaza un correo inválido sin llamar al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.iniciarSesion({ usuario: 'a@b', password: 'secreto1' })).rejects.toThrow(DomainError);
    expect(gateway.llamadas).toEqual([]);
  });

  it('exige usuario y contraseña', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.iniciarSesion({ usuario: ' ', password: '' }))
      .rejects.toThrow('Escribe tu correo (o usuario) y tu contraseña');
    expect(gateway.llamadas).toEqual([]);
  });
});

describe('AuthService.registrar', () => {
  it('guarda la sesión con datos válidos', async () => {
    const { servicio, store, gateway } = armar();
    await servicio.registrar(registroValido);
    expect(gateway.llamadas).toEqual(['registrar:ana']);
    expect(store.get()).not.toBeNull();
  });

  it('con confirmación distinta no llama al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.registrar({ ...registroValido, confirmacion: 'otra' }))
      .rejects.toThrow('Las contraseñas no coinciden');
    expect(gateway.llamadas).toEqual([]);
  });
});

describe('AuthService recuperación de contraseña', () => {
  it('solicita el código con el correo normalizado', async () => {
    const { servicio, gateway } = armar();
    await servicio.solicitarCodigo({ email: ' ANA@Correo.com ' });
    expect(gateway.llamadas).toEqual(['solicitarCodigo:ana@correo.com']);
  });

  it('el código debe tener exactamente 6 dígitos', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.restablecer({ email: 'ana@correo.com', codigo: '12345', nueva: 'secreto1', confirmacion: 'secreto1' }))
      .rejects.toThrow('El código tiene 6 dígitos');
    expect(gateway.llamadas).toEqual([]);
  });

  it('restablece con datos válidos y rechaza confirmación distinta', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.restablecer({ email: 'ana@correo.com', codigo: '123456', nueva: 'secreto1', confirmacion: 'x' }))
      .rejects.toThrow('Las contraseñas no coinciden');
    expect(await servicio.restablecer({ email: 'ana@correo.com', codigo: '123456', nueva: 'secreto1', confirmacion: 'secreto1' }))
      .toBe('Contraseña actualizada');
    expect(gateway.llamadas).toEqual(['restablecer:ana@correo.com:123456']);
  });
});

describe('AuthService sesión y huella', () => {
  it('cerrarSesion deja sesionActual en null', async () => {
    const { servicio } = armar({ sesion: sesionDe() });
    expect(servicio.sesionActual()?.usuario.username).toBe('ana');
    await servicio.cerrarSesion();
    expect(servicio.sesionActual()).toBeNull();
  });

  it('sesionActual ignora una sesión vencida', () => {
    const { servicio } = armar({ sesion: sesionDe(Date.now() - 1000) });
    expect(servicio.sesionActual()).toBeNull();
  });

  it('entrarConHuella cubre los cuatro resultados sin tocar el gateway', async () => {
    const ok = armar({ sesion: sesionDe() });
    expect(await ok.servicio.entrarConHuella()).toBe('ok');
    const cancelado = armar({ sesion: sesionDe(), huella: new FakeBiometria(true, false) });
    expect(await cancelado.servicio.entrarConHuella()).toBe('cancelado');
    const sinSesion = armar({ sesion: sesionDe(Date.now() - 1000) });
    expect(await sinSesion.servicio.entrarConHuella()).toBe('sin-sesion');
    const noDisponible = armar({ sesion: sesionDe(), huella: new FakeBiometria(false) });
    expect(await noDisponible.servicio.entrarConHuella()).toBe('no-disponible');
    for (const e of [ok, cancelado, sinSesion, noDisponible]) expect(e.gateway.llamadas).toEqual([]);
  });

  it('huellaDisponible refleja el puerto', async () => {
    expect(await armar({ huella: new FakeBiometria(false) }).servicio.huellaDisponible()).toBe(false);
  });
});
