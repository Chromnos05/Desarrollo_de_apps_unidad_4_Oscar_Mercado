// Pruebas del detector de agitado de Capacitor: iniciar y detener superpuestos.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const remove = vi.fn(async () => {});
let liberar!: () => void;
const addListener = vi.fn(() => new Promise<{ remove: typeof remove }>((resolver) => {
  liberar = () => resolver({ remove });
}));

vi.mock('@capacitor/motion', () => ({ Motion: { addListener: (...args: unknown[]) => (addListener as (...a: unknown[]) => unknown)(...args) } }));

import { CapacitorShakeDetector } from '../../../src/adapters/sensors/CapacitorShakeDetector';

describe('CapacitorShakeDetector', () => {
  beforeEach(() => { addListener.mockClear(); remove.mockClear(); });

  it('dos iniciar() superpuestos registran una sola escucha', async () => {
    const d = new CapacitorShakeDetector();
    const a = d.iniciar(() => {});
    const b = d.iniciar(() => {});
    liberar();
    await Promise.all([a, b]);
    expect(addListener).toHaveBeenCalledTimes(1);
  });

  it('detener() espera al registro pendiente y lo quita', async () => {
    const d = new CapacitorShakeDetector();
    const inicio = d.iniciar(() => {});
    const parada = d.detener();
    expect(remove).not.toHaveBeenCalled();
    liberar();
    await Promise.all([inicio, parada]);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('permite volver a iniciar después de detener', async () => {
    const d = new CapacitorShakeDetector();
    const primero = d.iniciar(() => {});
    liberar();
    await primero;
    await d.detener();
    const segundo = d.iniciar(() => {});
    liberar();
    await segundo;
    expect(addListener).toHaveBeenCalledTimes(2);
  });
});
