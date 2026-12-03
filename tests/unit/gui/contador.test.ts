// Pruebas del valor del contador animado (capa entrypoint/gui). Solo la función pura: no hay navegador en Vitest.
import { describe, expect, it } from 'vitest';
import { valorContador } from '../../../src/entrypoint/gui/composables/contador';

describe('valorContador', () => {
  it('devuelve null si el total no está disponible', () => {
    expect(valorContador(null, 0.5)).toBeNull();
  });

  it('va de 0 al objetivo y acota el progreso', () => {
    expect(valorContador(42, 0)).toBe(0);
    expect(valorContador(42, 1)).toBe(42);
    expect(valorContador(42, 2)).toBe(42);
    expect(valorContador(42, -1)).toBe(0);
  });

  it('usa una curva de salida cúbica', () => {
    expect(valorContador(100, 0.5)).toBe(88);
  });
});
