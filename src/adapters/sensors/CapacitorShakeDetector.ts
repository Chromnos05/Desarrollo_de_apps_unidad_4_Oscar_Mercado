// Detecta agitados con el acelerómetro de Capacitor Motion. Capa: adaptadores.
import { Motion } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';
import type { ShakeDetector } from '../../domain/ports/out/sensores';
import { crearDetectorAgitado } from './agitado';

export class CapacitorShakeDetector implements ShakeDetector {
  private escucha: PluginListenerHandle | null = null;

  /** Empieza a escuchar; si ya había una escucha activa no registra otra. */
  async iniciar(alAgitar: () => void): Promise<void> {
    if (this.escucha) return;
    const detectar = crearDetectorAgitado();
    this.escucha = await Motion.addListener('accel', (ev) => {
      // En algunos dispositivos la lectura con gravedad llega vacía: se ignora.
      const a = ev.accelerationIncludingGravity;
      if (!a) return;
      if (detectar(a.x, a.y, a.z)) alAgitar();
    });
  }

  async detener(): Promise<void> {
    const escucha = this.escucha;
    this.escucha = null;
    await escucha?.remove();
  }
}
