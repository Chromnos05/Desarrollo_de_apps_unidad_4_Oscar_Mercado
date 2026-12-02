// Dobles en memoria de los puertos de salida para probar la capa de aplicación.
import { Cancion } from '../../../src/domain/model/Cancion';
import { Usuario } from '../../../src/domain/model/Usuario';
import type { Session } from '../../../src/domain/model/Session';
import type { AuthGateway } from '../../../src/domain/ports/out/AuthGateway';
import type { CancionGateway } from '../../../src/domain/ports/out/CancionGateway';
import type { UsuarioGateway } from '../../../src/domain/ports/out/UsuarioGateway';
import type { SessionStore } from '../../../src/domain/ports/out/SessionStore';
import type { BiometricAuth, ShakeDetector } from '../../../src/domain/ports/out/sensores';

/** Sesión de ejemplo con vencimiento lejano. */
export function sesionDe(expiresAt = Date.now() + 3_600_000): Session {
  return {
    token: 'token-secreto',
    expiresAt,
    usuario: { id: 1, username: 'ana', nombre: 'Ana Pérez', email: 'ana@correo.com' },
  };
}

/** SessionStore que guarda la sesión en una variable. */
export function memoria(inicial: Session | null = null): SessionStore {
  let actual = inicial;
  return {
    async load() {},
    get: () => actual,
    async save(s) { actual = s; },
    async clear() { actual = null; },
  };
}

export class FakeAuthGateway implements AuthGateway {
  llamadas: string[] = [];
  async login(usuario: string, _password: string): Promise<Session> {
    this.llamadas.push(`login:${usuario}`);
    return sesionDe();
  }
  async registrar(d: { username: string; nombre: string; email: string; password: string }): Promise<Session> {
    this.llamadas.push(`registrar:${d.username}`);
    return sesionDe();
  }
  async solicitarCodigo(email: string): Promise<string> {
    this.llamadas.push(`solicitarCodigo:${email}`);
    return 'Código enviado';
  }
  async restablecer(email: string, codigo: string, _nueva: string): Promise<string> {
    this.llamadas.push(`restablecer:${email}:${codigo}`);
    return 'Contraseña actualizada';
  }
}

export class FakeCancionGateway implements CancionGateway {
  llamadas: string[] = [];
  canciones: Cancion[] = [];
  errorAlEliminar: Error | null = null;
  async listar() { this.llamadas.push('listar'); return this.canciones; }
  async obtener(id: number) {
    this.llamadas.push(`obtener:${id}`);
    const c = this.canciones.find((x) => x.id === id);
    if (!c) throw new Error('no existe');
    return c;
  }
  async crear(c: Cancion) { this.llamadas.push('crear'); return new Cancion({ ...propsDe(c), id: 100 }); }
  async actualizar(c: Cancion) { this.llamadas.push(`actualizar:${c.id}`); return c; }
  async eliminar(id: number) {
    this.llamadas.push(`eliminar:${id}`);
    if (this.errorAlEliminar) throw this.errorAlEliminar;
    return 'Canción eliminada';
  }
  async porRitmo(ritmo: string) { this.llamadas.push(`porRitmo:${ritmo}`); return this.canciones; }
  async porFechas(desde: string, hasta: string) { this.llamadas.push(`porFechas:${desde}:${hasta}`); return this.canciones; }
  async porDuracion(min: number, max: number) { this.llamadas.push(`porDuracion:${min}:${max}`); return this.canciones; }
}

function propsDe(c: Cancion) {
  return {
    id: c.id, nombre: c.nombre, ritmo: c.ritmo, duracion: c.duracion.segundos, album: c.album,
    posicionEnAlbum: c.posicionEnAlbum, banda: c.banda, interprete: c.interprete, autor: c.autor,
    fechaLanzamiento: c.fechaLanzamiento.value,
  };
}

export class FakeUsuarioGateway implements UsuarioGateway {
  llamadas: string[] = [];
  usuarios: Usuario[] = [new Usuario(1, 'ana', 'Ana Pérez', 'ana@correo.com')];
  async miPerfil() { this.llamadas.push('miPerfil'); return this.usuarios[0]; }
  async actualizarPerfil(username: string, nombre: string) {
    this.llamadas.push(`actualizarPerfil:${username}`);
    return new Usuario(1, username, nombre, 'ana@correo.com');
  }
  async cambiarPassword(_actual: string, _nueva: string) { this.llamadas.push('cambiarPassword'); return 'Contraseña actualizada'; }
  async eliminarCuenta() { this.llamadas.push('eliminarCuenta'); return 'Cuenta eliminada'; }
  async listar() { this.llamadas.push('listar'); return this.usuarios; }
  async porUsername(valor: string) { this.llamadas.push(`porUsername:${valor}`); return this.usuarios; }
  async porNombre(prefijo: string) { this.llamadas.push(`porNombre:${prefijo}`); return this.usuarios; }
}

export class FakeBiometria implements BiometricAuth {
  constructor(public hay = true, public acepta = true) {}
  async disponible() { return this.hay; }
  async verificar() { return this.acepta; }
}

export class FakeShakeDetector implements ShakeDetector {
  activo = false;
  alAgitar: (() => void) | null = null;
  async iniciar(alAgitar: () => void) { this.activo = true; this.alAgitar = alAgitar; }
  async detener() { this.activo = false; this.alAgitar = null; }
}
