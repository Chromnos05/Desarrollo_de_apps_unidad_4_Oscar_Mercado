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
    const interna = vi.fn(async () => 1);
    expect(await p.ejecutar(interna)).toBeUndefined();
    expect(interna).not.toHaveBeenCalled();
    fin();
    await primera;
  });

  it('dos ejecutar() seguidos sin esperar llaman a la función interna una sola vez', async () => {
    const p = usePeticion();
    const interna = vi.fn(async () => 1);
    const a = p.ejecutar(interna);
    const b = p.ejecutar(interna);
    await Promise.all([a, b]);
    expect(interna).toHaveBeenCalledTimes(1);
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
