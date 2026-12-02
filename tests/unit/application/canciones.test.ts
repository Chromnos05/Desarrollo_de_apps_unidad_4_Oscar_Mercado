// Pruebas del caso de uso de canciones (CancionService) con dobles en memoria.
import { describe, expect, it } from 'vitest';
import { CancionService } from '../../../src/application/services/CancionService';
import type { GuardarCancionCommand } from '../../../src/application/dto/commands/cancion-commands';
import { ApiError, DomainError } from '../../../src/domain/exceptions/errors';
import { Cancion } from '../../../src/domain/model/Cancion';
import { FakeCancionGateway } from './fakes';

const base: GuardarCancionCommand = {
  id: null, nombre: 'Bohemian Rhapsody', ritmo: 'Rock', minutos: 5, segundos: 54, album: 'A Night at the Opera',
  posicionEnAlbum: '11', banda: 'Queen', interprete: 'Freddie Mercury', autor: '', fechaLanzamiento: '1975-10-31',
};

function armar(canciones: Cancion[] = []) {
  const gateway = new FakeCancionGateway();
  gateway.canciones = canciones;
  return { gateway, servicio: new CancionService(gateway) };
}

describe('CancionService.guardar', () => {
  it('rechaza 75 segundos sin llamar al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.guardar({ ...base, minutos: 3, segundos: 75 })).rejects.toThrow(DomainError);
    expect(gateway.llamadas).toEqual([]);
  });

  it('rechaza una posición que no es número sin llamar al gateway', async () => {
    const { servicio, gateway } = armar();
    for (const posicion of ['abc', '0', '-2', '1.5']) {
      await expect(servicio.guardar({ ...base, posicionEnAlbum: posicion }))
        .rejects.toThrow('La posición en el álbum debe ser un número mayor que 0');
    }
    expect(gateway.llamadas).toEqual([]);
  });

  it('acepta la posición vacía como ausente', async () => {
    const { servicio } = armar();
    const r = await servicio.guardar({ ...base, posicionEnAlbum: '  ' });
    expect(r.posicionEnAlbum).toBeNull();
  });

  it('crea cuando id es null y actualiza cuando trae id', async () => {
    const { servicio, gateway } = armar();
    await servicio.guardar(base);
    await servicio.guardar({ ...base, id: 7 });
    expect(gateway.llamadas).toEqual(['crear', 'actualizar:7']);
  });

  it('responde con la duración en texto', async () => {
    const { servicio } = armar();
    const r = await servicio.guardar({ ...base, fechaLanzamiento: null });
    expect(r.duracion).toBe(354);
    expect(r.duracionTexto).toBe('5:54');
    expect(r.fechaLanzamiento).toBeNull();
  });
});

describe('CancionService.listar', () => {
  const canciones = [
    new Cancion({ id: 2, nombre: 'Zamba', ritmo: 'Cumbia', duracion: 100 }),
    new Cancion({ id: 1, nombre: 'Bohemian Rhapsody', ritmo: 'Rock', duracion: 354, banda: 'Queen' }),
    new Cancion({ id: 3, nombre: 'Ángel', ritmo: 'Balada', duracion: 200, interprete: 'Ana Gabriel' }),
  ];

  it('ordena por nombre en español', async () => {
    const { servicio } = armar(canciones);
    expect((await servicio.listar()).map((c) => c.nombre)).toEqual(['Ángel', 'Bohemian Rhapsody', 'Zamba']);
  });

  it('busca por banda sin importar mayúsculas', async () => {
    const { servicio } = armar(canciones);
    const r = await servicio.listar({ busqueda: 'QUEEN' });
    expect(r.map((c) => c.id)).toEqual([1]);
  });

  it('busca por ritmo e intérprete e ignora tildes', async () => {
    const { servicio } = armar(canciones);
    expect((await servicio.listar({ busqueda: 'angel' })).map((c) => c.id)).toEqual([3]);
    expect((await servicio.listar({ busqueda: 'gabriel' })).map((c) => c.id)).toEqual([3]);
    expect((await servicio.listar({ busqueda: 'cumbia' })).map((c) => c.id)).toEqual([2]);
  });
});

describe('CancionService.obtener y eliminar', () => {
  it('obtiene una canción como respuesta', async () => {
    const { servicio } = armar([new Cancion({ id: 1, nombre: 'Uno', ritmo: 'Pop', duracion: 60 })]);
    expect((await servicio.obtener(1)).nombre).toBe('Uno');
  });

  it('propaga el error del servidor con su mensaje', async () => {
    const { servicio, gateway } = armar();
    gateway.errorAlEliminar = new ApiError('No existe la canción con id 9', 404);
    await expect(servicio.eliminar(9)).rejects.toThrow('No existe la canción con id 9');
  });

  it('devuelve el mensaje del servidor al eliminar', async () => {
    const { servicio } = armar();
    expect(await servicio.eliminar(1)).toBe('Canción eliminada');
  });
});

describe('CancionService reportes', () => {
  it('reporte por ritmo vacío no llama al gateway', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.reportePorRitmo({ ritmo: ' ' })).rejects.toThrow(DomainError);
    expect(gateway.llamadas).toEqual([]);
  });

  it('rechaza fechas invertidas', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.reportePorFechas({ desde: '2024-05-01', hasta: '2024-01-01' }))
      .rejects.toThrow("La fecha 'desde' no puede ser posterior a 'hasta'");
    expect(gateway.llamadas).toEqual([]);
  });

  it('rechaza rangos de duración inválidos', async () => {
    const { servicio, gateway } = armar();
    await expect(servicio.reportePorDuracion({ min: -1, max: 10 })).rejects.toThrow('El rango de duración no es válido');
    await expect(servicio.reportePorDuracion({ min: 100, max: 50 })).rejects.toThrow('El rango de duración no es válido');
    expect(gateway.llamadas).toEqual([]);
  });

  it('con datos válidos llama al gateway', async () => {
    const { servicio, gateway } = armar();
    await servicio.reportePorRitmo({ ritmo: 'Rock' });
    await servicio.reportePorFechas({ desde: '2024-01-01', hasta: '2024-05-01' });
    await servicio.reportePorDuracion({ min: 60, max: 300 });
    expect(gateway.llamadas).toEqual(['porRitmo:Rock', 'porFechas:2024-01-01:2024-05-01', 'porDuracion:60:300']);
  });
});
