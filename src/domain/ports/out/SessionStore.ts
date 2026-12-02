// Puerto de salida: almacenamiento de la sesión. Capa: dominio.
import type { Session } from '../../model/Session';

export interface SessionStore {
  /** Lee la sesión guardada y la deja disponible para get(). */
  load(): Promise<void>;
  get(): Session | null;
  save(s: Session): Promise<void>;
  clear(): Promise<void>;
}
