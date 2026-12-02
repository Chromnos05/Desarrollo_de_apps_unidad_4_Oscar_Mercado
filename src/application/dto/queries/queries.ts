// Consultas y reportes que la interfaz pide a la aplicación. Capa: aplicación.

export interface ListarCancionesQuery { busqueda?: string }
export interface ReporteRitmoQuery { ritmo: string }
export interface ReporteFechasQuery { desde: string; hasta: string }
/** Rango de duración en segundos. */
export interface ReporteDuracionQuery { min: number; max: number }
export interface ReporteUsernameQuery { valor: string }
export interface ReporteNombreQuery { prefijo: string }
