// Puertos de salida: sensores del dispositivo (biometría y agitado). Capa: dominio.

export interface BiometricAuth {
  disponible(): Promise<boolean>;
  /** Devuelve false si la persona canceló la verificación. */
  verificar(): Promise<boolean>;
}

export interface ShakeDetector {
  iniciar(alAgitar: () => void): Promise<void>;
  detener(): Promise<void>;
}
