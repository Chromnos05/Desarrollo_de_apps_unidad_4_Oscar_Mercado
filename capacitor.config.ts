// Configuración de Capacitor: identidad de la app y carpeta web compilada.
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'co.edu.unicartagena.musicapp.ionic',
  appName: 'MusicApp',
  webDir: 'dist',
  // Fondo de la vista web antes de que cargue la interfaz: evita el destello blanco al abrir.
  backgroundColor: '#13111C',
  plugins: {
    // Iconos claros en las barras del sistema, porque el fondo de la app es oscuro.
    SystemBars: { style: 'DARK' },
  },
};

export default config;
