// Adaptador HTTP del puerto CancionGateway: CRUD y reportes de canciones. Capa: adaptadores.
import type { CancionGateway } from '../../domain/ports/out/CancionGateway';
import type { Cancion } from '../../domain/model/Cancion';
import type { CancionApi, MensajeApi } from '../dto/responses/api-responses';
import { cancionAApi, cancionDesdeApi } from '../mapper/api-mapper';
import type { HttpClient } from './HttpClient';

/** Ruta de una canción; el id se codifica por si algún día deja de ser numérico. */
const rutaDe = (id: number) => `/canciones/${encodeURIComponent(String(id))}`;

export class CancionHttpAdapter implements CancionGateway {
  constructor(private readonly http: HttpClient) {}

  async listar(): Promise<Cancion[]> {
    return (await this.http.request<CancionApi[]>('/canciones', { method: 'GET' })).map(cancionDesdeApi);
  }

  async obtener(id: number): Promise<Cancion> {
    return cancionDesdeApi(await this.http.request<CancionApi>(rutaDe(id), { method: 'GET' }));
  }

  async crear(c: Cancion): Promise<Cancion> {
    return cancionDesdeApi(await this.http.request<CancionApi>('/canciones', { method: 'POST', body: cancionAApi(c) }));
  }

  /** El id va en la ruta; el cuerpo no lo lleva. */
  async actualizar(c: Cancion): Promise<Cancion> {
    if (c.id === null) throw new Error('No se puede actualizar una canción sin id');
    return cancionDesdeApi(await this.http.request<CancionApi>(rutaDe(c.id), { method: 'PUT', body: cancionAApi(c) }));
  }

  async eliminar(id: number): Promise<string> {
    return (await this.http.request<MensajeApi>(rutaDe(id), { method: 'DELETE' })).mensaje;
  }

  async porRitmo(ritmo: string): Promise<Cancion[]> {
    return this.reporte('/canciones/reportes/ritmo', { ritmo });
  }

  async porFechas(desde: string, hasta: string): Promise<Cancion[]> {
    return this.reporte('/canciones/reportes/fechas', { desde, hasta });
  }

  async porDuracion(min: number, max: number): Promise<Cancion[]> {
    return this.reporte('/canciones/reportes/duracion', { min, max });
  }

  private async reporte(path: string, query: Record<string, string | number>): Promise<Cancion[]> {
    return (await this.http.request<CancionApi[]>(path, { method: 'GET', query })).map(cancionDesdeApi);
  }
}
