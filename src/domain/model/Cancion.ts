// Entidad Cancion: agrupa los datos de una canción y valida sus reglas. Capa: dominio.
import { DomainError } from '../exceptions/errors';
import { Duracion, FechaLanzamiento } from '../valueobjects/cancion-values';

export interface CancionProps {
  id: number | null;
  nombre: string;
  ritmo: string;
  duracion: number;
  album?: string | null;
  posicionEnAlbum?: number | null;
  banda?: string | null;
  interprete?: string | null;
  autor?: string | null;
  fechaLanzamiento?: string | null;
}

/** Recorta un texto opcional; vacío o ausente pasa a null. */
function opcional(valor: string | null | undefined): string | null {
  const limpio = (valor ?? '').trim();
  return limpio === '' ? null : limpio;
}

export class Cancion {
  readonly id: number | null;
  readonly nombre: string;
  readonly ritmo: string;
  readonly duracion: Duracion;
  readonly album: string | null;
  readonly posicionEnAlbum: number | null;
  readonly banda: string | null;
  readonly interprete: string | null;
  readonly autor: string | null;
  readonly fechaLanzamiento: FechaLanzamiento;

  /** @param hoy Fecha de referencia para validar la fecha de lanzamiento. */
  constructor(props: CancionProps, hoy: Date = new Date()) {
    const nombre = (props.nombre ?? '').trim();
    if (nombre === '') throw new DomainError('El nombre de la canción es obligatorio');
    // El ritmo no se limita a la lista: el servidor puede devolver ritmos
    // que la app no conoce y no deben romper la carga. Solo se exige que exista.
    const ritmo = (props.ritmo ?? '').trim();
    if (ritmo === '') throw new DomainError('El ritmo es obligatorio');
    const posicion = props.posicionEnAlbum ?? null;
    if (posicion !== null && (!Number.isInteger(posicion) || posicion <= 0)) {
      throw new DomainError('La posición en el álbum debe ser un número mayor que 0');
    }

    this.id = props.id;
    this.nombre = nombre;
    this.ritmo = ritmo;
    this.duracion = new Duracion(props.duracion);
    this.album = opcional(props.album);
    this.posicionEnAlbum = posicion;
    this.banda = opcional(props.banda);
    this.interprete = opcional(props.interprete);
    this.autor = opcional(props.autor);
    this.fechaLanzamiento = new FechaLanzamiento(props.fechaLanzamiento ?? null, hoy);
  }
}
