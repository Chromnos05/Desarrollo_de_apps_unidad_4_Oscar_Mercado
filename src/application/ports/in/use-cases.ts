// Puertos de entrada: lo que la interfaz puede pedirle a la aplicación. Capa: aplicación.
import type { LoginCommand, RegistroCommand, RestablecerCommand, SolicitarCodigoCommand } from '../../dto/commands/auth-commands';
import type { GuardarCancionCommand } from '../../dto/commands/cancion-commands';
import type { ActualizarPerfilCommand, CambiarPasswordCommand } from '../../dto/commands/usuario-commands';
import type {
  ListarCancionesQuery, ReporteDuracionQuery, ReporteFechasQuery, ReporteNombreQuery,
  ReporteRitmoQuery, ReporteUsernameQuery,
} from '../../dto/queries/queries';
import type { CancionResponse, SessionResponse, UsuarioResponse } from '../../dto/responses/responses';

export type ResultadoHuella = 'ok' | 'cancelado' | 'sin-sesion' | 'no-disponible';

export interface AuthUseCases {
  iniciarSesion(c: LoginCommand): Promise<SessionResponse>;
  registrar(c: RegistroCommand): Promise<SessionResponse>;
  solicitarCodigo(c: SolicitarCodigoCommand): Promise<string>;
  restablecer(c: RestablecerCommand): Promise<string>;
  sesionActual(): SessionResponse | null;
  cerrarSesion(): Promise<void>;
  huellaDisponible(): Promise<boolean>;
  entrarConHuella(): Promise<ResultadoHuella>;
}

export interface CancionUseCases {
  listar(q?: ListarCancionesQuery): Promise<CancionResponse[]>;
  obtener(id: number): Promise<CancionResponse>;
  guardar(c: GuardarCancionCommand): Promise<CancionResponse>;
  eliminar(id: number): Promise<string>;
  reportePorRitmo(q: ReporteRitmoQuery): Promise<CancionResponse[]>;
  reportePorFechas(q: ReporteFechasQuery): Promise<CancionResponse[]>;
  reportePorDuracion(q: ReporteDuracionQuery): Promise<CancionResponse[]>;
}

export interface UsuarioUseCases {
  miPerfil(): Promise<UsuarioResponse>;
  actualizarPerfil(c: ActualizarPerfilCommand): Promise<UsuarioResponse>;
  cambiarPassword(c: CambiarPasswordCommand): Promise<string>;
  eliminarCuenta(): Promise<string>;
  listar(): Promise<UsuarioResponse[]>;
  reportePorUsername(q: ReporteUsernameQuery): Promise<UsuarioResponse[]>;
  reportePorNombre(q: ReporteNombreQuery): Promise<UsuarioResponse[]>;
}

export interface SensorUseCases {
  /** Empieza a escuchar el agitado; devuelve la función para dejar de escuchar. */
  escucharAgitado(alAgitar: () => void): () => void;
}

export interface UseCases {
  auth: AuthUseCases;
  canciones: CancionUseCases;
  usuarios: UsuarioUseCases;
  sensores: SensorUseCases;
}
