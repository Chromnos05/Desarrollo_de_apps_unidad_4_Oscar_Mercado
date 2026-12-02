// Guarda la sesión en el dispositivo con Capacitor Preferences. Capa: adaptadores.
import type { Session } from '../../domain/model/Session';
import type { SessionStore } from '../../domain/ports/out/SessionStore';

/** Subconjunto de Preferences que usamos; permite probar con un doble en memoria. */
export interface PreferencesLike {
  get(o: { key: string }): Promise<{ value: string | null }>;
  set(o: { key: string; value: string }): Promise<void>;
  remove(o: { key: string }): Promise<void>;
}

const CLAVE = 'musicapp.session';

function esSesion(v: unknown): v is Session {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Record<string, unknown>;
  const u = s.usuario as Record<string, unknown> | null;
  return (
    typeof s.token === 'string' && s.token !== '' &&
    typeof s.expiresAt === 'number' && Number.isFinite(s.expiresAt) &&
    typeof u === 'object' && u !== null &&
    typeof u.id === 'number' &&
    typeof u.username === 'string' &&
    typeof u.nombre === 'string' &&
    typeof u.email === 'string'
  );
}

export class PreferencesSessionStore implements SessionStore {
  private actual: Session | null = null;

  constructor(private readonly prefs: PreferencesLike) {}

  /** Lee la sesión guardada; si está corrupta o incompleta la descarta y borra la clave. */
  async load(): Promise<void> {
    const { value } = await this.prefs.get({ key: CLAVE });
    this.actual = null;
    if (value === null) return;
    try {
      const datos: unknown = JSON.parse(value);
      if (esSesion(datos)) {
        this.actual = datos;
        return;
      }
    } catch {
      // JSON ilegible: se trata igual que una sesión inválida.
    }
    await this.prefs.remove({ key: CLAVE });
  }

  get(): Session | null {
    return this.actual;
  }

  /** La memoria se actualiza antes de escribir para que get() ya refleje el cambio. */
  async save(s: Session): Promise<void> {
    this.actual = s;
    await this.prefs.set({ key: CLAVE, value: JSON.stringify(s) });
  }

  /** Igual que save: HttpClient consulta get() justo después y no debe ver la sesión vieja. */
  async clear(): Promise<void> {
    this.actual = null;
    await this.prefs.remove({ key: CLAVE });
  }
}
