// Pruebas de UsuarioService y SensorService con dobles en memoria.
import { describe, expect, it } from 'vitest';
import { SensorService } from '../../../src/application/services/SensorService';
import { UsuarioService } from '../../../src/application/services/UsuarioService';
import { DomainError } from '../../../src/domain/exceptions/errors';
import { FakeShakeDetector, FakeUsuarioGateway, memoria, sesionDe } from './fakes';

function armar() {
  const gateway = new FakeUsuarioGateway();
  const store = memoria(sesionDe());
  return { gateway, store, servicio: new UsuarioService(gateway, store) };
}

describe('UsuarioService perfil', () => {
  it('devuelve mi perfil como respuesta', async () => {
    const r = await armar().servicio.miPerfil();
    expect(r).toEqual({ id: 1, username: 'ana', nombre: 'Ana Pérez', email: 'ana@correo.com' });
  });

  it('actualizarPerfil actualiza el nombre y username de la sesión', async () => {
    const { servicio, store } = armar();
    await servicio.actualizarPerfil({ username: 'ana2', nombre: 'Ana María' });
    expect(store.get()?.usuario.nombre).toBe('Ana María');
    expect(store.get()?.usuario.username).toBe('ana2');
    expect(store.get()?.token).toBe('token-secreto');
  });

  it('actualizarPerfil con username inválido no llama al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.actualizarPerfil({ username: 'a', nombre: 'Ana' })).rejects.toThrow(DomainError);
    expect(gateway.llamadas).toEqual([]);
  });
});

describe('UsuarioService.cambiarPassword', () => {
  it('con confirmación distinta no llama al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.cambiarPassword({ actual: 'vieja123', nueva: 'nueva123', confirmacion: 'otra123' }))
      .rejects.toThrow('Las contraseñas no coinciden');
    expect(gateway.llamadas).toEqual([]);
  });

  it('con nueva igual a la actual no llama al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.cambiarPassword({ actual: 'vieja123', nueva: 'vieja123', confirmacion: 'vieja123' }))
      .rejects.toThrow(DomainError);
    expect(gateway.llamadas).toEqual([]);
  });

  it('exige la contraseña actual y una nueva válida', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.cambiarPassword({ actual: '', nueva: 'nueva123', confirmacion: 'nueva123' })).rejects.toThrow(DomainError);
    await expect(servicio.cambiarPassword({ actual: 'vieja123', nueva: '123', confirmacion: '123' })).rejects.toThrow(DomainError);
    expect(gateway.llamadas).toEqual([]);
  });

  it('con datos válidos devuelve el mensaje del servidor', async () => {
    const { servicio } = armar();
    expect(await servicio.cambiarPassword({ actual: 'vieja123', nueva: 'nueva123', confirmacion: 'nueva123' }))
      .toBe('Contraseña actualizada');
  });
});

describe('UsuarioService cuenta y reportes', () => {
  it('eliminarCuenta limpia la sesión', async () => {
    const { servicio, store } = armar();
    expect(await servicio.eliminarCuenta()).toBe('Cuenta eliminada');
    expect(store.get()).toBeNull();
  });

  it('lista usuarios como respuestas', async () => {
    expect((await armar().servicio.listar()).map((u) => u.username)).toEqual(['ana']);
  });

  it('reporte por prefijo vacío no llama al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.reportePorNombre({ prefijo: '  ' })).rejects.toThrow(DomainError);
    await expect(servicio.reportePorUsername({ valor: '' })).rejects.toThrow(DomainError);
    expect(gateway.llamadas).toEqual([]);
  });

  it('reportes con datos llaman al gateway recortando el texto', async () => {
    const { servicio, gateway } = armar();
    await servicio.reportePorNombre({ prefijo: ' An ' });
    await servicio.reportePorUsername({ valor: 'ana' });
    expect(gateway.llamadas).toEqual(['porNombre:An', 'porUsername:ana']);
  });
});

describe('SensorService', () => {
  it('escucharAgitado inicia el detector y la función devuelta lo detiene', async () => {
    const detector = new FakeShakeDetector();
    const servicio = new SensorService(detector);
    let agitados = 0;
    const detener = servicio.escucharAgitado(() => { agitados++; });
    await Promise.resolve();
    expect(detector.activo).toBe(true);
    detector.alAgitar?.();
    expect(agitados).toBe(1);
    detener();
    await Promise.resolve();
    expect(detector.activo).toBe(false);
  });
});
