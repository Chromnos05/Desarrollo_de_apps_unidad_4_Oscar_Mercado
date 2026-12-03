// Pruebas del filtro local de canciones.
import { describe, expect, it } from 'vitest';
import type { CancionResponse } from '../../../src/application/dto/responses/responses';
import { filtrarCanciones } from '../../../src/entrypoint/gui/composables/filtrarCanciones';

const base = { duracion: 180, duracionTexto: '3:00', album: null, posicionEnAlbum: null, autor: null, fechaLanzamiento: null };
const lista: CancionResponse[] = [
  { ...base, id: 1, nombre: 'Ángel', ritmo: 'Balada', banda: null, interprete: 'Ana' },
  { ...base, id: 2, nombre: 'Tren', ritmo: 'Rock', banda: 'Los Rieles', interprete: null },
];

describe('filtrarCanciones', () => {
  it('sin texto devuelve todo', () => {
    expect(filtrarCanciones(lista, '  ')).toHaveLength(2);
  });
  it('ignora tildes y mayúsculas', () => {
    expect(filtrarCanciones(lista, 'ANGEL').map((c) => c.id)).toEqual([1]);
  });
  it('busca en banda, intérprete y ritmo', () => {
    expect(filtrarCanciones(lista, 'rieles').map((c) => c.id)).toEqual([2]);
    expect(filtrarCanciones(lista, 'ana').map((c) => c.id)).toEqual([1]);
    expect(filtrarCanciones(lista, 'rock').map((c) => c.id)).toEqual([2]);
  });
});
