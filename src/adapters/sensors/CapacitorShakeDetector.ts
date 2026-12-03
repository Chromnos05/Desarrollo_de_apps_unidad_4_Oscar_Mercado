// Detecta agitados con el acelerómetro de Capacitor Motion. Capa: adaptadores.
import { Motion } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';
import type { ShakeDetector } from '../../domain/ports/out/sensores';
import { crearDetectorAgitado } from './agitado';

export class CapacitorShakeDetector implements ShakeDetector {
  /**
   * Registro en curso o ya hecho. Se guarda la promesa (no solo el resultado) para que
   * una segunda llamada a iniciar() mientras se espera el plugin reutilice el mismo
   * registro en vez de crear otra escucha que nadie podría quitar.
   */
  private registro: Promise<PluginListenerHandle> | null = null;

  /** Empieza a escuchar; si ya había una escucha (o está por registrarse) no registra otra. */
  async iniciar(alAgitar: () => void): Promise<void> {
    if (this.registro) {
      await this.registro;
      return;
    }
    const detectar = crearDetectorAgitado();
    const registro = Motion.addListener('accel', (ev) => {
      // En algunos dispositivos la lectura con gravedad llega vacía: se ignora.
      const a = ev.accelerationIncludingGravity;
      if (!a) return;
      if (detectar(a.x, a.y, a.z)) alAgitar();
    });
    this.registro = registro;
    try {
      await registro;
    } catch (e) {
      // Si el registro falló no hay nada que quitar y se permite reintentar.
      if (this.registro === registro) this.registro = null;
      throw e;
    }
  }

  /** Quita la escucha; si el registro aún está pendiente, espera a que termine para poder quitarlo. */
  async detener(): Promise<void> {
    const registro = this.registro;
    this.registro = null;
    if (!registro) return;
    try {
      (await registro).remove();
    } catch {
      // El registro falló: no quedó escucha activa.
    }
  }
}
