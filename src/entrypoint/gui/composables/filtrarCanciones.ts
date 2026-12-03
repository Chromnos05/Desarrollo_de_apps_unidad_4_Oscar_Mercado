// Filtro local de la lista de canciones por texto de búsqueda. Capa: entrypoint/gui.
import type { CancionResponse } from '../../../application/dto/responses/responses';

/** Pasa a minúsculas y quita tildes para que "angel" encuentre "Ángel" (misma regla que CancionService). */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/**
 * Filtra por nombre, banda, intérprete o ritmo sobre la lista ya cargada.
 * Se hace aquí y no con `canciones.listar({busqueda})` porque ese caso de uso vuelve a
 * pedir toda la lista al servidor, y no debe haber una petición por cada letra escrita.
 */
export function filtrarCanciones(lista: CancionResponse[], busqueda: string): CancionResponse[] {
  const termino = normalizar(busqueda.trim());
  if (termino === '') return lista;
  return lista.filter((c) =>
    [c.nombre, c.banda, c.interprete, c.ritmo].some((campo) => normalizar(campo ?? '').includes(termino)));
}
