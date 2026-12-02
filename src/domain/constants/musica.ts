// Constantes de la música y de las contraseñas. Capa: dominio.

/** Ritmos que ofrece la app, con esta grafía y en este orden. */
export const RITMOS = [
  'Rock', 'Pop', 'Salsa', 'Vallenato', 'Reggaeton', 'Balada', 'Merengue',
  'Bachata', 'Cumbia', 'Champeta', 'Rap', 'Electronica', 'Jazz', 'Otro',
] as const;

export const RITMO_POR_DEFECTO = 'Rock';

/** Longitud mínima de la contraseña (igual que en el backend). */
export const MIN_PASSWORD = 6;
