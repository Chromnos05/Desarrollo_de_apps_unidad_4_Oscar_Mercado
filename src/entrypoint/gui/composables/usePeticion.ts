// Composable para ejecutar una petición mostrando estado de carga, error y aviso de lentitud. Capa: entrypoint/gui.
import { ref, type Ref } from 'vue';
import { errorMessage } from '../context';

/** Milisegundos tras los cuales se avisa que el servidor tarda (suele estar "despertando"). */
const MS_LENTO = 5000;

export interface Peticion {
  ocupado: Ref<boolean>;
  error: Ref<string>;
  lento: Ref<boolean>;
  ejecutar<T>(fn: () => Promise<T>): Promise<T | undefined>;
}

/**
 * Envuelve una operación asíncrona. Ignora nuevas llamadas mientras hay una en curso
 * (evita envíos dobles) y no relanza errores: los deja en `error` para mostrarlos.
 */
export function usePeticion(): Peticion {
  const ocupado = ref(false);
  const error = ref('');
  const lento = ref(false);

  async function ejecutar<T>(fn: () => Promise<T>): Promise<T | undefined> {
    if (ocupado.value) return undefined;
    ocupado.value = true;
    error.value = '';
    lento.value = false;
    const temporizador = setTimeout(() => { lento.value = true; }, MS_LENTO);
    try {
      return await fn();
    } catch (e) {
      error.value = errorMessage(e);
      return undefined;
    } finally {
      clearTimeout(temporizador);
      ocupado.value = false;
      lento.value = false;
    }
  }

  return { ocupado, error, lento, ejecutar };
}
