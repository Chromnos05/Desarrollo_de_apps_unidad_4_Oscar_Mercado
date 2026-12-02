import { describe, expect, it } from 'vitest';
import { PreferencesSessionStore, type PreferencesLike } from '../../../src/adapters/storage/PreferencesSessionStore';
import type { Session } from '../../../src/domain/model/Session';

const CLAVE = 'musicapp.session';

/** Preferences en memoria para no tocar el dispositivo. */
function crearPrefs(inicial: Record<string, string> = {}) {
  const datos = new Map(Object.entries(inicial));
  const prefs: PreferencesLike & { datos: Map<string, string> } = {
    datos,
    async get({ key }) {
      return { value: datos.get(key) ?? null };
    },
    async set({ key, value }) {
      datos.set(key, value);
    },
    async remove({ key }) {
      datos.delete(key);
    },
  };
  return prefs;
}

const sesion: Session = {
  token: 'abc',
  expiresAt: 1_900_000_000_000,
  usuario: { id: 1, username: 'oscar', nombre: 'Oscar Mercado', email: 'o@x.co' },
};

describe('PreferencesSessionStore', () => {
  it('con JSON corrupto deja null y borra la clave', async () => {
    const prefs = crearPrefs({ [CLAVE]: '{no es json' });
    const store = new PreferencesSessionStore(prefs);
    await store.load();
    expect(store.get()).toBeNull();
    expect(prefs.datos.has(CLAVE)).toBe(false);
  });

  it('sin token válido la trata como corrupta', async () => {
    const { token: _t, ...sinToken } = sesion;
    const prefs = crearPrefs({ [CLAVE]: JSON.stringify(sinToken) });
    const store = new PreferencesSessionStore(prefs);
    await store.load();
    expect(store.get()).toBeNull();
    expect(prefs.datos.has(CLAVE)).toBe(false);
  });

  it('rechaza un usuario incompleto o con tipos erróneos', async () => {
    const mala = { ...sesion, usuario: { ...sesion.usuario, id: '1' } };
    const prefs = crearPrefs({ [CLAVE]: JSON.stringify(mala) });
    const store = new PreferencesSessionStore(prefs);
    await store.load();
    expect(store.get()).toBeNull();
  });

  it('sin nada guardado queda en null', async () => {
    const store = new PreferencesSessionStore(crearPrefs());
    await store.load();
    expect(store.get()).toBeNull();
  });

  it('lo guardado con save lo lee otra instancia', async () => {
    const prefs = crearPrefs();
    await new PreferencesSessionStore(prefs).save(sesion);
    const otra = new PreferencesSessionStore(prefs);
    await otra.load();
    expect(otra.get()).toEqual(sesion);
  });

  it('clear borra solo la clave de la sesión', async () => {
    const prefs = crearPrefs({ otra: 'x' });
    const store = new PreferencesSessionStore(prefs);
    await store.save(sesion);
    await store.clear();
    expect(prefs.datos.has(CLAVE)).toBe(false);
    expect(prefs.datos.get('otra')).toBe('x');
    expect(store.get()).toBeNull();
  });

  it('save y clear actualizan la memoria antes de terminar la escritura', async () => {
    let terminar!: () => void;
    const pausa = new Promise<void>((r) => (terminar = r));
    const prefs: PreferencesLike = {
      get: async () => ({ value: null }),
      set: () => pausa,
      remove: () => pausa,
    };
    const store = new PreferencesSessionStore(prefs);
    const guardando = store.save(sesion);
    expect(store.get()).toEqual(sesion);
    const borrando = store.clear();
    expect(store.get()).toBeNull();
    terminar();
    await Promise.all([guardando, borrando]);
  });
});
