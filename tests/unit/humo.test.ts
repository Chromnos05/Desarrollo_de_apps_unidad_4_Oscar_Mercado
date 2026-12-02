// Prueba de humo: comprueba que el ejecutor de pruebas funciona.
import { describe, expect, it } from 'vitest';

describe('humo', () => {
  it('suma correctamente', () => {
    expect(1 + 1).toBe(2);
  });
});
