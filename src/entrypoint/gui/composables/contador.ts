// Contador numérico animado que respeta el movimiento reducido. Capa: entrypoint/gui.
import { onBeforeUnmount, ref, watch, type Ref } from 'vue';

/**
 * Valor mostrado en un instante de la animación. Es pura para poder probarla sin navegador.
 * `null` significa "total no disponible" (error o carga): se devuelve tal cual para mostrar "—"
 * y no un número que sube hasta 0. El progreso se acota a [0, 1] y la curva es de salida cúbica.
 */
export function valorContador(objetivo: number | null, progreso: number): number | null {
  if (objetivo === null) return null;
  const p = Math.min(1, Math.max(0, progreso));
  return Math.round(objetivo * (1 - Math.pow(1 - p, 3)));
}

/** Indica si la persona pidió menos movimiento; si el navegador no tiene matchMedia se anima. */
function movimientoReducido(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Devuelve un valor que sube de 0 al objetivo cada vez que este cambia (900 ms por defecto).
 * Con movimiento reducido, sin requestAnimationFrame o con objetivo nulo, salta al valor final al instante.
 */
export function useContador(objetivo: Ref<number | null>, duracionMs = 900): Ref<number | null> {
  const valor = ref<number | null>(objetivo.value === null ? null : 0);
  let cuadro = 0;

  function cancelar(): void {
    if (cuadro && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(cuadro);
    cuadro = 0;
  }

  function animar(meta: number | null): void {
    cancelar();
    if (meta === null || movimientoReducido() || typeof requestAnimationFrame !== 'function') {
      valor.value = meta;
      return;
    }
    const inicio = performance.now();
    const paso = (ahora: number): void => {
      const progreso = (ahora - inicio) / duracionMs;
      valor.value = valorContador(meta, progreso);
      cuadro = progreso < 1 ? requestAnimationFrame(paso) : 0;
    };
    valor.value = 0;
    cuadro = requestAnimationFrame(paso);
  }

  watch(objetivo, animar, { immediate: true });
  onBeforeUnmount(cancelar);

  return valor;
}
