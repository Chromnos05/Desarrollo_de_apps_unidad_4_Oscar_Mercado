// Verifica la identidad con huella o con el PIN/patrón del dispositivo. Capa: adaptadores.
import { BiometricAuth as PluginBiometrico } from '@aparajita/capacitor-biometric-auth';
import type { BiometricAuth } from '../../domain/ports/out/sensores';

export class CapacitorBiometricAuth implements BiometricAuth {
  /** Hay verificación posible con huella enrolada o, al menos, con el bloqueo del dispositivo. */
  async disponible(): Promise<boolean> {
    try {
      const r = await PluginBiometrico.checkBiometry();
      return r.isAvailable || r.deviceIsSecure;
    } catch {
      return false;
    }
  }

  /** Cualquier rechazo del plugin (cancelar, fallo, bloqueo) se reporta como false. */
  async verificar(): Promise<boolean> {
    try {
      await PluginBiometrico.authenticate({
        reason: 'Confirma tu identidad para entrar a MusicApp',
        cancelTitle: 'Cancelar',
        allowDeviceCredential: true,
        androidTitle: 'MusicApp',
        androidSubtitle: 'Usa tu huella o el bloqueo del celular',
      });
      return true;
    } catch {
      return false;
    }
  }
}
