// Caso de uso de autenticación: login, registro, recuperación y huella. Capa: aplicación.
import { DomainError } from '../../domain/exceptions/errors';
import { sesionVigente } from '../../domain/model/Session';
import type { AuthGateway } from '../../domain/ports/out/AuthGateway';
import type { SessionStore } from '../../domain/ports/out/SessionStore';
import type { BiometricAuth } from '../../domain/ports/out/sensores';
import { Email, NombrePersona, Password, Username } from '../../domain/valueobjects/usuario-values';
import type { LoginCommand, RegistroCommand, RestablecerCommand, SolicitarCodigoCommand } from '../dto/commands/auth-commands';
import type { SessionResponse } from '../dto/responses/responses';
import { toSessionResponse } from '../mapper/respuestas';
import type { AuthUseCases, ResultadoHuella } from '../ports/in/use-cases';

export class AuthService implements AuthUseCases {
  constructor(
    private readonly gateway: AuthGateway,
    private readonly sesiones: SessionStore,
    private readonly huella: BiometricAuth,
  ) {}

  /** Entra con correo o username y guarda la sesión. */
  async iniciarSesion(c: LoginCommand): Promise<SessionResponse> {
    const usuario = (c.usuario ?? '').trim();
    if (usuario === '' || (c.password ?? '') === '') {
      throw new DomainError('Escribe tu correo (o usuario) y tu contraseña');
    }
    // Si parece un correo se valida como tal; si no, se toma como username tal cual.
    const identificador = usuario.includes('@') ? new Email(usuario).value : usuario;
    const sesion = await this.gateway.login(identificador, c.password);
    await this.sesiones.save(sesion);
    return toSessionResponse(sesion);
  }

  /** Crea la cuenta y deja la sesión iniciada. */
  async registrar(c: RegistroCommand): Promise<SessionResponse> {
    const nombre = new NombrePersona(c.nombre);
    const username = new Username(c.username);
    const email = new Email(c.email);
    const password = new Password(c.password);
    if (c.confirmacion !== c.password) throw new DomainError('Las contraseñas no coinciden');
    const sesion = await this.gateway.registrar({
      username: username.value, nombre: nombre.value, email: email.value, password: password.value,
    });
    await this.sesiones.save(sesion);
    return toSessionResponse(sesion);
  }

  /** Pide el código de recuperación al correo indicado. */
  async solicitarCodigo(c: SolicitarCodigoCommand): Promise<string> {
    return this.gateway.solicitarCodigo(new Email(c.email).value);
  }

  /** Cambia la contraseña usando el código de 6 dígitos recibido. */
  async restablecer(c: RestablecerCommand): Promise<string> {
    const email = new Email(c.email);
    const codigo = (c.codigo ?? '').trim();
    if (!/^\d{6}$/.test(codigo)) throw new DomainError('El código tiene 6 dígitos');
    const nueva = new Password(c.nueva);
    if (c.confirmacion !== c.nueva) throw new DomainError('Las contraseñas no coinciden');
    return this.gateway.restablecer(email.value, codigo, nueva.value);
  }

  /** Sesión guardada si todavía no venció; la respuesta no incluye el token. */
  sesionActual(): SessionResponse | null {
    const s = this.sesiones.get();
    return sesionVigente(s) ? toSessionResponse(s) : null;
  }

  async cerrarSesion(): Promise<void> {
    await this.sesiones.clear();
  }

  huellaDisponible(): Promise<boolean> {
    return this.huella.disponible();
  }

  /**
   * Entra con la huella reutilizando la sesión guardada: no llama al servidor.
   * Por eso exige una sesión vigente además de la verificación.
   */
  async entrarConHuella(): Promise<ResultadoHuella> {
    if (!(await this.huella.disponible())) return 'no-disponible';
    if (!sesionVigente(this.sesiones.get())) return 'sin-sesion';
    return (await this.huella.verificar()) ? 'ok' : 'cancelado';
  }
}
