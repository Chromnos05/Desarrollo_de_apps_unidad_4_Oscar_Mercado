// Composable que ejecuta una acción cuando se agita el dispositivo mientras la pantalla está visible. Capa: entrypoint/gui.
import { onIonViewDidEnter, onIonViewWillLeave } from '@ionic/vue';
import { useApplication } from '../context';

/**
 * Escucha el agitado solo mientras la pantalla está activa. Ionic mantiene las pantallas
 * en memoria al navegar, por eso se usan sus eventos de vista y no onMounted/onUnmounted.
 */
export function useAgitado(alAgitar: () => void): void {
  const { sensores } = useApplication();
  let detener: (() => void) | null = null;

  onIonViewDidEnter(() => {
    // Evita dos escuchas si el evento de entrada se dispara más de una vez seguida.
    detener ??= sensores.escucharAgitado(alAgitar);
  });
  onIonViewWillLeave(() => {
    detener?.();
    detener = null;
  });
}
