// Caso de uso de sensores: escucha del agitado del dispositivo. Capa: aplicación.
import type { ShakeDetector } from '../../domain/ports/out/sensores';
import type { SensorUseCases } from '../ports/in/use-cases';

export class SensorService implements SensorUseCases {
  constructor(private readonly detector: ShakeDetector) {}

  /** Empieza a escuchar el agitado; la función devuelta deja de escuchar. */
  escucharAgitado(alAgitar: () => void): () => void {
    // El detector arranca de forma asíncrona. Se encadena la detención a ese
    // arranque para que detener() justo después de escuchar() no se pierda.
    // Si el sensor no existe (navegador) el fallo se ignora: el agitado es un extra.
    const inicio = this.detector.iniciar(alAgitar).catch(() => {});
    return () => {
      void inicio.then(() => this.detector.detener()).catch(() => {});
    };
  }
}
