import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mx.plataformaeducativa.alumno',
  appName: 'Plataforma Alumno',
  webDir: 'dist',
  plugins: {
    // En Android la app corre en https://localhost y el WebView bloquearía las llamadas
    // a http://IP:3000 (contenido mixto y CORS). Con CapacitorHttp, axios sale por el
    // lado nativo y ninguna de las dos reglas aplica. En el navegador no cambia nada.
    CapacitorHttp: { enabled: true },
  },
};

export default config;
