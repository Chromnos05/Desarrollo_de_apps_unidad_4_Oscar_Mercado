// Formas de las respuestas de la API que usan los adaptadores. Capa: adaptadores.

/** Cuerpo que devuelve el backend cuando una petición falla. */
export interface ErrorResponse {
  estado: number;
  error: string;
  mensaje: string;
}
