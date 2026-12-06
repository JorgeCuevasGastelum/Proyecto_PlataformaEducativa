# App del alumno (avance 5)

"Mi día" del alumno en el teléfono: las clases de hoy, el horario de la semana, los avisos y el estado de cuenta, y recordatorios antes de cada clase. Hecha con **Ionic React + Capacitor** y usa el mismo servicio que el portal y el panel. No tiene endpoints propios.

Solo entran alumnos. Con una cuenta de maestro o de administrador la app dice que es para alumnos y no guarda la sesión.

## Qué se reutiliza del portal

| En la app | Viene de | Cambio |
|---|---|---|
| `src/compartido/api.ts` | `portal/src/compartido/servicios/api.ts` | La dirección del servicio se puede cambiar desde la app |
| `src/compartido/tipos.ts` | `portal/src/compartido/tipos.ts` | Ninguno: importa los tipos de `src/dominio/entidades.ts` |
| `src/compartido/formato.ts` | `portal/src/compartido/formato.ts` | Ninguno |
| `src/sesion/` | `portal/src/sesion/` | Rechaza cuentas que no son de alumno |

## Correrla en la computadora

Primero el servicio (en la raíz del repo, ver el README principal), y luego:

```powershell
cd movil
copy .env.ejemplo .env
npm install
npm run dev
```

Abre http://localhost:8100. El `.env` de la raíz debe incluir `http://localhost:8100` en `ORIGENES_PERMITIDOS`.

Para que se vea como teléfono, en el navegador abre las herramientas de desarrollador (F12) y activa la vista de dispositivo.

Cuenta de prueba: `lucia@alumnos.edu.mx` / `Potros2026`.

## Instalarla en un teléfono Android

Hace falta [Android Studio](https://developer.android.com/studio), que trae el JDK y el SDK de Android.

1. **Que el teléfono llegue al servicio.** El teléfono y la compu en la misma red Wi-Fi. Saca la IP de la compu con `ipconfig` (por ejemplo `192.168.1.50`) y permite Node.js en el Firewall de Windows para redes privadas. Prueba abriendo `http://192.168.1.50:3000/docs` en el navegador del teléfono.
2. **Generar el APK:**

   ```powershell
   cd movil
   npm run build
   npx cap sync android
   cd android
   .\gradlew.bat assembleDebug
   ```

   Queda en `movil/android/app/build/outputs/apk/debug/app-debug.apk`. También se puede abrir el proyecto en Android Studio con `npx cap open android` y darle Run con el teléfono conectado por USB.
3. **Instalarlo:** con el cable (`adb install app-debug.apk`) o copiando el APK al teléfono y abriéndolo (hay que permitir instalar de "orígenes desconocidos").
4. **Apuntar al servicio:** en la pantalla Entrar, toca "Cambiar servidor" y escribe `http://192.168.1.50:3000` (tu IP). Se guarda en el teléfono.

El APK de depuración se firma solo con la llave de depuración de tu compu. Las llaves de un APK de producción (`.jks`, `.keystore`) y sus contraseñas **nunca** se suben al repositorio; el `.gitignore` ya las excluye.

## Decisiones de la conexión

- **CapacitorHttp** está activado en `capacitor.config.ts`. En Android la app corre en `https://localhost`, y el WebView bloquearía las llamadas a `http://IP:3000` por contenido mixto y por CORS. Con CapacitorHttp, las peticiones de axios salen por el lado nativo y ninguna de las dos reglas aplica.
- **`android:usesCleartextTraffic="true"`** en el `AndroidManifest.xml` permite hablar con el servicio por `http`. Con un servicio en `https` se puede quitar.
- **Áreas seguras:** `index.html` lleva `viewport-fit=cover` y todo va dentro de `IonHeader` / `IonContent` / `IonTabBar`, que dejan libre la muesca y la barra de gestos.

## Estructura

```
movil/
  capacitor.config.ts     id de la app y CapacitorHttp
  android/                proyecto nativo (lo genera Capacitor)
  src/
    App.tsx               rutas: Entrar, las 4 pestañas y Ajustes
    compartido/           api, tipos, formato, Encabezado
    sesion/               entrar, salir, sesión vencida
    paginas/              Entrar, Hoy, Horario, Avisos, Pagos, Ajustes
```
