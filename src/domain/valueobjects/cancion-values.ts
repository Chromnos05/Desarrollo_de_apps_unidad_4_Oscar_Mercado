// Objetos de valor de la canción: duración y fecha de lanzamiento. Capa: dominio.
import { DomainError } from '../exceptions/errors';

const MSG_DURACION = 'La duración debe ser un número de segundos mayor que 0';
const MSG_MIN_SEG = 'Los minutos deben ser enteros y los segundos estar entre 0 y 59';
const PATRON_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Duración de una canción en segundos enteros (> 0). */
export class Duracion {
  readonly segundos: number;

  constructor(segundos: number) {
    if (!Number.isInteger(segundos) || segundos <= 0) throw new DomainError(MSG_DURACION);
    this.segundos = segundos;
  }

  /** Crea la duración desde minutos y segundos (segundos entre 0 y 59). */
  static desdeMinutosSegundos(minutos: number, segundos: number): Duracion {
    // Se valida antes de sumar para no aceptar "3:60" ni valores no numéricos.
    // El mensaje habla de minutos y segundos; el de "mayor que 0" lo da el constructor cuando el total es 0.
    if (!Number.isInteger(minutos) || minutos < 0 || !Number.isInteger(segundos) || segundos < 0 || segundos > 59) {
      throw new DomainError(MSG_MIN_SEG);
    }
    return new Duracion(minutos * 60 + segundos);
  }

  get minutos(): number {
    return Math.floor(this.segundos / 60);
  }

  get segundosRestantes(): number {
    return this.segundos % 60;
  }

  /** Formato "m:ss", por ejemplo "5:54". */
  get texto(): string {
    return `${this.minutos}:${String(this.segundosRestantes).padStart(2, '0')}`;
  }
}

/** Convierte año, mes y día en el texto "AAAA-MM-DD". */
function aTexto(anio: number, mes: number, dia: number): string {
  return `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/** Fecha de lanzamiento opcional, en formato "AAAA-MM-DD", como máximo hoy + 1 año. */
export class FechaLanzamiento {
  readonly value: string | null;

  /** @param hoy Fecha de referencia (se inyecta para poder probar). */
  constructor(raw: string | null, hoy: Date = new Date()) {
    if (raw === null || raw === undefined || raw.trim() === '') {
      this.value = null;
      return;
    }
    const texto = raw.trim();
    const m = PATRON_FECHA.exec(texto);
    if (!m) throw new DomainError('La fecha de lanzamiento debe tener el formato AAAA-MM-DD');
    const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
    // Se reconstruye la fecha para descartar días imposibles como 2026-02-30.
    const real = new Date(anio, mes - 1, dia);
    if (real.getFullYear() !== anio || real.getMonth() !== mes - 1 || real.getDate() !== dia) {
      throw new DomainError('La fecha de lanzamiento no es válida');
    }
    // Se compara como texto de calendario local, sin pasar por UTC, para que
    // la zona horaria no mueva el límite un día.
    const limite = aTexto(hoy.getFullYear() + 1, hoy.getMonth() + 1, hoy.getDate());
    if (texto > limite) {
      throw new DomainError('La fecha de lanzamiento no puede superar un año desde hoy');
    }
    this.value = texto;
  }
}
