// Contexto de la interfaz: acceso a los casos de uso por inyección y manejo de errores. Capa: entrypoint/gui.
import { inject, type InjectionKey } from 'vue';
import type { UseCases } from '../../application/ports/in/use-cases';

/** Llave con la que main.ts entrega los casos de uso a todas las pantallas. */
export const USE_CASES: InjectionKey<UseCases> = Symbol('USE_CASES');

/** Devuelve los casos de uso; falla pronto si alguien monta un componente sin el contenedor. */
export function useApplication(): UseCases {
  const casos = inject(USE_CASES);
  if (!casos) throw new Error('Los casos de uso no fueron provistos a la interfaz');
  return casos;
}

/** Texto para mostrar al usuario; evita filtrar objetos raros que no sean Error. */
export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Ocurrió un error inesperado';
}
