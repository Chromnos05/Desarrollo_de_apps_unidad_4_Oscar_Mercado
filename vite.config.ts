// Configuración de Vite: plugin de Vue y proxy de desarrollo hacia la API.
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [vue()],
    server: {
      proxy: {
        // El proxy evita problemas de CORS al desarrollar en el navegador.
        '/api': {
          target: env.API_PROXY_TARGET || 'https://musicapp-api-ten.vercel.app',
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
