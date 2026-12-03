// Punto de entrada: compone la aplicación, protege las rutas y monta Vue con Ionic.
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { IonicVue } from '@ionic/vue';
import { createApp } from 'vue';
import { sesiones, useCases } from './bootstrap/container';
import App from './entrypoint/gui/App.vue';
import { USE_CASES } from './entrypoint/gui/context';
import { accionAtras, rutaDeArranque } from './entrypoint/gui/acceso';
import { createAppRouter } from './entrypoint/gui/router';

import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';
import '@ionic/vue/css/palettes/dark.always.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/500.css';
import './entrypoint/gui/theme/variables.css';
import './entrypoint/gui/theme/app.css';
import './entrypoint/gui/theme/animaciones.css';

async function iniciar(): Promise<void> {
  // La sesión se carga antes del router: el guard necesita saber si hay sesión desde la primera navegación.
  await sesiones.load();

  const app = createApp(App).use(IonicVue, { mode: 'md' });
  const router = createAppRouter(useCases);

  window.addEventListener('session-expired', () => {
    if (router.currentRoute.value.path === '/login') return;
    void router.replace('/login?expirada=1');
  });

  // Capacitor solo avisa del botón atrás a la página (y así a Ionic) si hay una escucha registrada;
  // por eso esta queda vacía: la decisión se toma abajo, en el sistema de prioridades de Ionic.
  void CapacitorApp.addListener('backButton', () => undefined);

  // Prioridad 1: por encima del manejador del router de Ionic (0), que retrocedería por su cuenta,
  // y por debajo de alertas, calendarios y menús (100). Así, si hay algo abierto, atrás solo lo
  // cierra; si no, se vuelve a la pantalla anterior o se sale de la app.
  document.addEventListener('ionBackButton', (ev) => {
    const { register } = (ev as CustomEvent<{ register: (prioridad: number, manejar: () => void) => void }>).detail;
    register(1, () => {
      const hayHistorial = Boolean(router.options.history.state.back);
      if (accionAtras(router.currentRoute.value.path, hayHistorial) === 'volver') router.back();
      else void CapacitorApp.exitApp();
    });
  });

  // Con sesión guardada en el celular se arranca en el login, que pide la huella antes de entrar.
  // Se navega antes de app.use(router) para que Inicio no alcance a mostrarse ni un instante.
  const destino = rutaDeArranque(useCases.auth.sesionActual() !== null, Capacitor.isNativePlatform());
  if (destino) await router.replace(destino);

  app.provide(USE_CASES, useCases);
  app.use(router);
  await router.isReady();
  app.mount('#app');
}

void iniciar();
