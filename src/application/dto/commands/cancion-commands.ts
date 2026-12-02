// Comando para crear o editar una canción. Capa: aplicación.

/** Datos tal como salen del formulario: todo texto, sin validar. `id` null significa crear. */
export interface GuardarCancionCommand {
  id: number | null;
  nombre: string;
  ritmo: string;
  minutos: number;
  segundos: number;
  album: string;
  posicionEnAlbum: string;
  banda: string;
  interprete: string;
  autor: string;
  fechaLanzamiento: string | null;
}
