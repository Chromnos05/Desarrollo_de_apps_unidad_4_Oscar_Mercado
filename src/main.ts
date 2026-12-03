// Punto de entrada: compone la aplicación, protege las rutas y monta Vue con Ionic.
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { IonicVue } from '@ionic/vue';
import { createApp } from 'vue';
import { sesiones, useCases } from './bootstrap/container';
import App from './entrypoint/gui/App.vue';
import { USE_CASES } from './entrypoint/gui/context';
import { rutaDeArranque } from './entrypoint/gui/acceso';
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

  // En Android, atrás retrocede en el historial y solo sale de la app cuando ya no hay a dónde volver.
  void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) router.back();
    else void CapacitorApp.exitApp();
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
