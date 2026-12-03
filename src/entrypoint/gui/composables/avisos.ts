// Avisos y confirmaciones de Ionic reutilizables por las pantallas. Capa: entrypoint/gui.
import { alertController, toastController } from '@ionic/vue';

/** Muestra un toast breve. */
export async function avisar(message: string, color: 'success' | 'warning' | 'danger' = 'success'): Promise<void> {
  const toast = await toastController.create({ message, duration: 2500, color });
  await toast.present();
}

/** Pide confirmación con una alerta; devuelve true solo si el usuario pulsa el botón de confirmar. */
export async function confirmar(header: string, textoConfirmar = 'Eliminar'): Promise<boolean> {
  const alerta = await alertController.create({
    header,
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      { text: textoConfirmar, role: 'confirm' },
    ],
  });
  await alerta.present();
  const { role } = await alerta.onDidDismiss();
  return role === 'confirm';
}
