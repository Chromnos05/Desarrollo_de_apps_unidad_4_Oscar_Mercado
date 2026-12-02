// Rutas de la aplicación y control de acceso a las pantallas privadas. Capa: entrypoint/gui.
import { createRouter } from '@ionic/vue-router';
import { createWebHistory, type Router, type RouteRecordRaw } from 'vue-router';
import type { UseCases } from '../../application/ports/in/use-cases';
import { INICIO, destinoSeguro, resolverAcceso } from './acceso';

export { destinoSeguro, resolverAcceso };

const rutas: RouteRecordRaw[] = [
  { path: '/', redirect: INICIO },
  {
    path: '/tabs/',
    component: () => import('./views/TabsView.vue'),
    children: [
      { path: '', redirect: INICIO },
      { path: 'inicio', component: () => import('./views/InicioView.vue') },
      { path: 'canciones', component: () => import('./views/CancionesView.vue') },
      { path: 'canciones/nueva', component: () => import('./views/CancionFormView.vue') },
      { path: 'canciones/:id', component: () => import('./views/CancionFormView.vue') },
      { path: 'reportes', component: () => import('./views/ReportesView.vue') },
      { path: 'perfil', component: () => import('./views/PerfilView.vue') },
    ],
  },
  { path: '/login', component: () => import('./views/LoginView.vue'), meta: { publica: true } },
  { path: '/registro', component: () => import('./views/RegistroView.vue'), meta: { publica: true } },
  { path: '/recuperar', component: () => import('./views/RecuperarView.vue'), meta: { publica: true } },
  { path: '/:pathMatch(.*)*', redirect: INICIO },
];

/** Crea el router y protege las rutas privadas según la sesión guardada. */
export function createAppRouter(app: UseCases): Router {
  const router = createRouter({ history: createWebHistory(import.meta.env.BASE_URL), routes: rutas });
  // La sesión se consulta en cada navegación: así un cierre de sesión surte efecto de inmediato.
  router.beforeEach((to) => resolverAcceso(to, app.auth.sesionActual() !== null));
  return router;
}
