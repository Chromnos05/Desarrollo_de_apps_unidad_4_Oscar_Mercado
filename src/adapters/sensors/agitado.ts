// Regla de detección de agitado a partir de lecturas del acelerómetro. Capa: adaptadores.

const GRAVEDAD = 9.81;

/**
 * Crea un detector que dice si una lectura (m/s²) cuenta como agitado.
 * Con la pausa evitamos que un solo movimiento dispare varias veces la acción.
 */
export function crearDetectorAgitado(
  o: { umbralG?: number; pausaMs?: number; ahora?: () => number } = {},
): (x: number, y: number, z: number) => boolean {
  const umbralG = o.umbralG ?? 2.7;
  const pausaMs = o.pausaMs ?? 3000;
  const ahora = o.ahora ?? Date.now;
  let ultimo = Number.NEGATIVE_INFINITY;

  return (x, y, z) => {
    const g = Math.sqrt(x * x + y * y + z * z) / GRAVEDAD;
    if (g < umbralG) return false;
    const t = ahora();
    if (t - ultimo < pausaMs) return false;
    ultimo = t;
    return true;
  };
}
