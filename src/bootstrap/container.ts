// Raíz de composición: arma adaptadores y servicios y expone los casos de uso. Capa: bootstrap.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { AuthHttpAdapter } from '../adapters/http/AuthHttpAdapter';
import { CancionHttpAdapter } from '../adapters/http/CancionHttpAdapter';
import { HttpClient } from '../adapters/http/HttpClient';
import { UsuarioHttpAdapter } from '../adapters/http/UsuarioHttpAdapter';
import { CapacitorBiometricAuth } from '../adapters/sensors/CapacitorBiometricAuth';
import { CapacitorShakeDetector } from '../adapters/sensors/CapacitorShakeDetector';
import { NullBiometricAuth, NullShakeDetector } from '../adapters/sensors/nulos';
import { PreferencesSessionStore } from '../adapters/storage/PreferencesSessionStore';
import type { UseCases } from '../application/ports/in/use-cases';
import { AuthService } from '../application/services/AuthService';
import { CancionService } from '../application/services/CancionService';
import { SensorService } from '../application/services/SensorService';
import { UsuarioService } from '../application/services/UsuarioService';
import type { SessionStore } from '../domain/ports/out/SessionStore';

const baseUrl: string = import.meta.env.VITE_API_BASE_URL || '/api';

// En el navegador no hay acelerómetro ni huella: se usan adaptadores nulos para que la app siga funcionando.
const nativo = Capacitor.isNativePlatform();

export const sesiones: SessionStore = new PreferencesSessionStore(Preferences);

// La interfaz escucha este evento para llevar al usuario al login cuando el servidor rechaza el token.
const http = new HttpClient(baseUrl, sesiones, () => window.dispatchEvent(new Event('session-expired')));

export const useCases: UseCases = {
  auth: new AuthService(new AuthHttpAdapter(http), sesiones, nativo ? new CapacitorBiometricAuth() : new NullBiometricAuth()),
  canciones: new CancionService(new CancionHttpAdapter(http)),
  usuarios: new UsuarioService(new UsuarioHttpAdapter(http), sesiones),
  sensores: new SensorService(nativo ? new CapacitorShakeDetector() : new NullShakeDetector()),
};
