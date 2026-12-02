import { describe, expect, it } from 'vitest';
import { crearDetectorAgitado } from '../../../src/adapters/sensors/agitado';

describe('crearDetectorAgitado', () => {
  it('no detecta nada con el teléfono en reposo', () => {
    const detectar = crearDetectorAgitado({ ahora: () => 0 });
    expect(detectar(0, 0, 9.81)).toBe(false);
  });

  it('detecta una aceleración por encima de 2,7 G', () => {
    const detectar = crearDetectorAgitado({ ahora: () => 0 });
    expect(detectar(30, 0, 0)).toBe(true);
  });

  it('respeta la pausa de 3000 ms entre agitados', () => {
    let t = 10_000;
    const detectar = crearDetectorAgitado({ ahora: () => t });
    expect(detectar(30, 0, 0)).toBe(true);
    t += 1000;
    expect(detectar(30, 0, 0)).toBe(false);
    t += 2100;
    expect(detectar(30, 0, 0)).toBe(true);
  });

  it('acepta umbral y pausa personalizados', () => {
    let t = 0;
    const detectar = crearDetectorAgitado({ umbralG: 1, pausaMs: 100, ahora: () => t });
    expect(detectar(0, 0, 15)).toBe(true);
    t = 150;
    expect(detectar(0, 0, 15)).toBe(true);
  });
});
