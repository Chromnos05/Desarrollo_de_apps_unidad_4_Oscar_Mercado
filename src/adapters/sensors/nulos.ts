// Sensores de relleno para la web y las pruebas, donde no hay hardware. Capa: adaptadores.
import type { BiometricAuth, ShakeDetector } from '../../domain/ports/out/sensores';

export class NullShakeDetector implements ShakeDetector {
  async iniciar(): Promise<void> {}
  async detener(): Promise<void> {}
}

export class NullBiometricAuth implements BiometricAuth {
  async disponible(): Promise<boolean> {
    return false;
  }
  async verificar(): Promise<boolean> {
    return false;
  }
}
