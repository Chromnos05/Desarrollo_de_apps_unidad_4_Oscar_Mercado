// Pruebas del composable usePeticion: ocupado, error y aviso de lentitud.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePeticion } from '../../../src/entrypoint/gui/composables/usePeticion';

describe('usePeticion', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('devuelve el resultado y deja el estado limpio', async () => {
    const p = usePeticion();
    expect(await p.ejecutar(async () => 7)).toBe(7);
    expect(p.ocupado.value).toBe(false);
    expect(p.error.value).toBe('');
  });

  it('guarda el mensaje de error y no relanza', async () => {
    const p = usePeticion();
    expect(await p.ejecutar(async () => { throw new Error('Falló'); })).toBeUndefined();
    expect(p.error.value).toBe('Falló');
    expect(p.ocupado.value).toBe(false);
  });

  it('ignora llamadas mientras hay una en curso', async () => {
    const p = usePeticion();
    let fin!: () => void;
    const primera = p.ejecutar(() => new Promise<void>((r) => { fin = r; }));
    expect(await p.ejecutar(async () => 1)).toBeUndefined();
    fin();
    await primera;
  });

  it('marca lento tras 5 s y lo reinicia al terminar', async () => {
    const p = usePeticion();
    let fin!: () => void;
    const pendiente = p.ejecutar(() => new Promise<void>((r) => { fin = r; }));
    await vi.advanceTimersByTimeAsync(4999);
    expect(p.lento.value).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(p.lento.value).toBe(true);
    fin();
    await pendiente;
    expect(p.lento.value).toBe(false);
  });
});
