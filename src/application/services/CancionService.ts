// Caso de uso de canciones: guardar, listar con búsqueda y reportes. Capa: aplicación.
import { DomainError } from '../../domain/exceptions/errors';
import { Cancion } from '../../domain/model/Cancion';
import type { CancionGateway } from '../../domain/ports/out/CancionGateway';
import { Duracion } from '../../domain/valueobjects/cancion-values';
import type { GuardarCancionCommand } from '../dto/commands/cancion-commands';
import type {
  ListarCancionesQuery, ReporteDuracionQuery, ReporteFechasQuery, ReporteRitmoQuery,
} from '../dto/queries/queries';
import type { CancionResponse } from '../dto/responses/responses';
import { toCancionResponse } from '../mapper/respuestas';
import type { CancionUseCases } from '../ports/in/use-cases';

const MSG_POSICION = 'La posición en el álbum debe ser un número mayor que 0';

/** Pasa a minúsculas y quita tildes para que "angel" encuentre "Ángel". */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/** Convierte el texto del formulario en posición: vacío es null; si no, entero > 0. */
function leerPosicion(texto: string): number | null {
  const limpio = (texto ?? '').trim();
  if (limpio === '') return null;
  // Solo dígitos: "1.5", "-2" o "abc" no son posiciones válidas.
  if (!/^\d+$/.test(limpio) || Number(limpio) <= 0) throw new DomainError(MSG_POSICION);
  return Number(limpio);
}

export class CancionService implements CancionUseCases {
  constructor(private readonly gateway: CancionGateway) {}

  /** Lista ordenada por nombre; con `busqueda` filtra en local por nombre, banda, intérprete o ritmo. */
  async listar(q: ListarCancionesQuery = {}): Promise<CancionResponse[]> {
    const todas = await this.gateway.listar();
    const termino = normalizar((q.busqueda ?? '').trim());
    const filtradas = termino === ''
      ? todas
      : todas.filter((c) =>
        [c.nombre, c.banda, c.interprete, c.ritmo].some((campo) => normalizar(campo ?? '').includes(termino)));
    return [...filtradas]
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
      .map(toCancionResponse);
  }

  async obtener(id: number): Promise<CancionResponse> {
    return toCancionResponse(await this.gateway.obtener(id));
  }

  /** Valida con el dominio antes de llamar al servidor; crea si no hay id, si no actualiza. */
  async guardar(c: GuardarCancionCommand): Promise<CancionResponse> {
    // La duración se arma primero para rechazar "3:75" en vez de sumarlo como 255 s.
    const duracion = Duracion.desdeMinutosSegundos(c.minutos, c.segundos);
    const cancion = new Cancion({
      id: c.id,
      nombre: c.nombre,
      ritmo: c.ritmo,
      duracion: duracion.segundos,
      album: c.album,
      posicionEnAlbum: leerPosicion(c.posicionEnAlbum),
      banda: c.banda,
      interprete: c.interprete,
      autor: c.autor,
      fechaLanzamiento: c.fechaLanzamiento,
    });
    const guardada = cancion.id === null
      ? await this.gateway.crear(cancion)
      : await this.gateway.actualizar(cancion);
    return toCancionResponse(guardada);
  }

  /** Elimina la canción y devuelve el mensaje del servidor. */
  eliminar(id: number): Promise<string> {
    return this.gateway.eliminar(id);
  }

  async reportePorRitmo(q: ReporteRitmoQuery): Promise<CancionResponse[]> {
    const ritmo = (q.ritmo ?? '').trim();
    if (ritmo === '') throw new DomainError('Elige un ritmo');
    return (await this.gateway.porRitmo(ritmo)).map(toCancionResponse);
  }

  async reportePorFechas(q: ReporteFechasQuery): Promise<CancionResponse[]> {
    const desde = (q.desde ?? '').trim();
    const hasta = (q.hasta ?? '').trim();
    if (desde === '' || hasta === '') throw new DomainError("Elige las fechas 'desde' y 'hasta'");
    // Las fechas AAAA-MM-DD se ordenan igual como texto que como fecha.
    if (desde > hasta) throw new DomainError("La fecha 'desde' no puede ser posterior a 'hasta'");
    return (await this.gateway.porFechas(desde, hasta)).map(toCancionResponse);
  }

  /** Rango en segundos. */
  async reportePorDuracion(q: ReporteDuracionQuery): Promise<CancionResponse[]> {
    if (!Number.isFinite(q.min) || !Number.isFinite(q.max) || q.min < 0 || q.max < q.min) {
      throw new DomainError('El rango de duración no es válido');
    }
    return (await this.gateway.porDuracion(q.min, q.max)).map(toCancionResponse);
  }
}
