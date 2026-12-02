// Reglas puras de acceso a las pantallas; viven aparte del router para probarse sin cargar Ionic. Capa: entrypoint/gui.

export const INICIO = '/tabs/inicio';

/**
 * Acepta solo rutas internas para el parámetro `redirect`: así nadie puede armar un enlace
 * de login que, tras entrar, mande al usuario a un sitio externo.
 */
export function destinoSeguro(redirect: unknown): string {
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect;
  }
  return INICIO;
}

/** Decide si se puede entrar a la ruta; si no, indica a dónde mandar al usuario. */
export function resolverAcceso(
  ruta: { path: string; meta: { publica?: boolean } },
  haySesion: boolean,
): true | { path: string; query: { redirect: string } } {
  if (ruta.meta.publica || haySesion) return true;
  return { path: '/login', query: { redirect: ruta.path } };
}
