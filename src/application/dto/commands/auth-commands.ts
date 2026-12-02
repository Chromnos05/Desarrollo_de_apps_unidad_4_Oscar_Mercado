// Comandos de autenticación que la interfaz envía a la aplicación. Capa: aplicación.

export interface LoginCommand { usuario: string; password: string }

export interface RegistroCommand {
  nombre: string;
  username: string;
  email: string;
  password: string;
  confirmacion: string;
}

export interface SolicitarCodigoCommand { email: string }

export interface RestablecerCommand {
  email: string;
  codigo: string;
  nueva: string;
  confirmacion: string;
}
