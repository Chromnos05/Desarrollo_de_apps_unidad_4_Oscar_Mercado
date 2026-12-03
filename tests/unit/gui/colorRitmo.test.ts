// Pruebas de la familia de color de cada ritmo (capa entrypoint/gui).
import { describe, expect, it } from 'vitest';
import { RITMOS } from '../../../src/domain/constants/musica';
import { colorDeRitmo } from '../../../src/entrypoint/gui/composables/colorRitmo';

describe('colorDeRitmo', () => {
  it('asigna la familia de cada grupo de ritmos', () => {
    expect(colorDeRitmo('Rock')).toBe('violeta');
    expect(colorDeRitmo('salsa')).toBe('rosa');
    expect(colorDeRitmo(' Vallenato ')).toBe('turquesa');
    expect(colorDeRitmo('Electrónica')).toBe('ambar');
  });

  it('usa gris para Otro, ritmos desconocidos, nulos y vacíos', () => {
    expect(colorDeRitmo('Otro')).toBe('gris');
    expect(colorDeRitmo('Tango')).toBe('gris');
    expect(colorDeRitmo(null)).toBe('gris');
    expect(colorDeRitmo(undefined)).toBe('gris');
    expect(colorDeRitmo('')).toBe('gris');
    expect(colorDeRitmo('   ')).toBe('gris');
  });

  it('cada uno de los 14 ritmos tiene familia y solo Otro es gris', () => {
    expect(RITMOS).toHaveLength(14);
    for (const ritmo of RITMOS) {
      const familia = colorDeRitmo(ritmo);
      expect(familia).toBeDefined();
      if (ritmo === 'Otro') expect(familia).toBe('gris');
      else expect(familia).not.toBe('gris');
    }
  });
});
