// Configuración de Capacitor: identidad de la app y carpeta web compilada.
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'co.edu.unicartagena.musicapp.ionic',
  appName: 'MusicApp',
  webDir: 'dist',
  plugins: {
    // Iconos claros en las barras del sistema, porque el fondo de la app es oscuro.
    SystemBars: { style: 'DARK' },
  },
};

export default config;
