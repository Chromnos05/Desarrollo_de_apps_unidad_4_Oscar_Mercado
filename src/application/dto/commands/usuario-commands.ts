// Comandos del perfil de usuario. Capa: aplicación.

export interface ActualizarPerfilCommand { username: string; nombre: string }

export interface CambiarPasswordCommand { actual: string; nueva: string; confirmacion: string }
