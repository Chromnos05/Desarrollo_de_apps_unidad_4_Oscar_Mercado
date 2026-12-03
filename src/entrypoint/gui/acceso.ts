// Reglas puras de acceso a las pantallas; viven aparte del router para probarse sin cargar Ionic. Capa: entrypoint/gui.

export const INICIO = '/tabs/inicio';

/**
 * Acepta solo rutas internas para el parámetro `redirect`: así nadie puede armar un enlace
 * de login que, tras entrar, mande al usuario a un sitio externo. Se rechaza también la barra
 * invertida porque algunos navegadores la tratan como "/" y '/\\evil.com' equivaldría a '//evil.com'.
 */
export function destinoSeguro(redirect: unknown): string {
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//') && !redirect.includes('\\')) {
    return redirect;
  }
  return INICIO;
}

/** Decide si se puede entrar a la ruta (conserva query y hash en el redirect); si no, indica a dónde mandar al usuario. */
export function resolverAcceso(
  ruta: { fullPath: string; meta: { publica?: boolean } },
  haySesion: boolean,
): true | { path: string; query: { redirect: string } } {
  if (ruta.meta.publica || haySesion) return true;
  return { path: '/login', query: { redirect: ruta.fullPath } };
}

/**
 * Ruta con la que arranca la app. En el celular, si quedó una sesión guardada, se abre el login
 * para confirmar con huella quién la usa (así nadie entra solo con tener el teléfono desbloqueado).
 * En el navegador no hay huella, por eso se mantiene la entrada directa. `null` = arranque normal.
 */
export function rutaDeArranque(haySesion: boolean, nativo: boolean): string | null {
  return haySesion && nativo ? '/login?arranque=1' : null;
}

/**
 * Qué hace el botón atrás de Android cuando no hay ningún diálogo abierto.
 * En las pantallas de acceso sale de la app: tras "Salir" la sesión sigue guardada (para la huella)
 * y volver atrás llevaría de nuevo a las pestañas sin pedir huella ni contraseña.
 */
export function accionAtras(ruta: string, hayHistorial: boolean): 'volver' | 'salir' {
  if (ruta === '/login') return 'salir';
  return hayHistorial ? 'volver' : 'salir';
}
