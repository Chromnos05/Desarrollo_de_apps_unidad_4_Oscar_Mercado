// Puerto de salida: acceso a las canciones del usuario. Capa: dominio.
import type { Cancion } from '../../model/Cancion';

export interface CancionGateway {
  listar(): Promise<Cancion[]>;
  obtener(id: number): Promise<Cancion>;
  crear(c: Cancion): Promise<Cancion>;
  actualizar(c: Cancion): Promise<Cancion>;
  eliminar(id: number): Promise<string>;
  porRitmo(ritmo: string): Promise<Cancion[]>;
  porFechas(desde: string, hasta: string): Promise<Cancion[]>;
  porDuracion(min: number, max: number): Promise<Cancion[]>;
}
