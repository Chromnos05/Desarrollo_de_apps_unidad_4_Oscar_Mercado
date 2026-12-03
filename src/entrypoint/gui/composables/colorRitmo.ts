// Familia de color de cada ritmo, usada por los chips de las canciones. Capa: entrypoint/gui.

export type FamiliaColor = 'violeta' | 'rosa' | 'turquesa' | 'ambar' | 'gris';

/** Ritmos conocidos por familia, ya normalizados (minúsculas y sin tildes). */
const FAMILIAS: Record<Exclude<FamiliaColor, 'gris'>, string[]> = {
  violeta: ['rock', 'pop', 'balada', 'jazz'],
  rosa: ['salsa', 'merengue', 'bachata', 'reggaeton'],
  turquesa: ['vallenato', 'cumbia', 'champeta'],
  ambar: ['rap', 'electronica'],
};

/** Quita espacios externos, mayúsculas y tildes para comparar sin importar cómo se guardó el ritmo. */
function normalizar(ritmo: string): string {
  return ritmo.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/**
 * Devuelve la familia de color del ritmo. Las canciones antiguas pueden traerlo nulo,
 * vacío o fuera de la lista: en esos casos (y para "Otro") el resultado es `gris`, nunca un error.
 */
export function colorDeRitmo(ritmo: string | null | undefined): FamiliaColor {
  if (!ritmo) return 'gris';
  const clave = normalizar(ritmo);
  for (const [familia, ritmos] of Object.entries(FAMILIAS)) {
    if (ritmos.includes(clave)) return familia as FamiliaColor;
  }
  return 'gris';
}
