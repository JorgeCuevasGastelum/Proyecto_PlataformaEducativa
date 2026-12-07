# App del alumno (avance 5)

"Mi día" del alumno en el teléfono: las clases de hoy, el horario de la semana, los avisos y el estado de cuenta, y recordatorios antes de cada clase. Hecha con **Ionic React + Capacitor** y usa el mismo servicio que el portal y el panel. No tiene endpoints propios.

Solo entran alumnos. Con una cuenta de maestro o de administrador la app dice que es para alumnos y no guarda la sesión.

**APK listo para instalar:** [release v1.0](https://github.com/JorgeCuevasGastelum/Proyecto_PlataformaEducativa/releases/tag/v1.0) (Android 8 o más reciente).

## Pantallas

| Pestaña | Qué muestra |
|---|---|
| Hoy | La clase en curso o la siguiente (con cuánto falta), y la lista de clases del día |
| Horario | Las clases de la semana, un día a la vez (lunes a sábado) |
| Avisos | Los avisos del período abierto; al tocar uno se abre completo |
| Pagos | El total por pagar arriba, los cargos pendientes (vencidos en rojo) y los ya pagados. Solo consulta: para pagar se usa el portal |
| Ajustes (engrane) | Prender los recordatorios, cuántos minutos antes, la cuenta y salir |

Todas las listas se recargan jalando hacia abajo, y cada pantalla tiene sus estados de cargando, error con "Reintentar" y vacío.

## Recordatorios de clase (la capacidad del teléfono)

**Por qué esta.** En la computadora el alumno entra al portal cuando quiere; el teléfono lo trae todo el día. Lo que más le sirve del teléfono es que le avise antes de cada clase sin tener que abrir nada. Por eso se eligieron las notificaciones locales (`@capacitor/local-notifications`): se programan en el mismo teléfono a partir del horario que ya da el servicio, sin servidor de notificaciones ni cambios en el servicio.

**Cómo funciona.** En Ajustes, "Recordarme mis clases" programa una notificación semanal por cada clase, 10, 15 o 30 minutos antes (el alumno elige). El botón "Probar recordatorio" manda una a los 5 segundos para ver cómo llega. Cada vez que se abre la app se vuelven a programar con el horario actual, por si el alumno se inscribió o se dio de baja de una materia. Al salir de la cuenta se cancelan.

**Permiso.**

- Declarado: `POST_NOTIFICATIONS` en `android/app/src/main/AndroidManifest.xml`. El plugin agrega `SCHEDULE_EXACT_ALARM` para que el aviso llegue al minuto exacto; la primera vez Android abre su pantalla "Alarmas y recordatorios" para permitirlo.
- Se pide **cuando el alumno prende el interruptor**, no al abrir la app, para que sepa para qué es.
- Todas las llamadas al plugin están dentro de `try/catch` (`src/recordatorios/servicio.ts`) y regresan un estado: `listo`, `sin-permiso`, `no-disponible` o `error`.

**Si no se puede usar.**

| Caso | Qué hace la app |
|---|---|
| El alumno niega el permiso | El interruptor se queda apagado y Ajustes explica cómo activarlo desde los ajustes del teléfono |
| Lo quita después desde los ajustes del teléfono | Al abrir Ajustes se revisa el permiso, se apaga el interruptor y se muestra el mismo aviso |
| Se usa en el navegador (`npm run dev`) | No hay notificaciones: el interruptor queda deshabilitado y dice que solo funcionan en la app instalada |
| Falla el plugin | Se avisa que no se pudieron programar |

En todos los casos se ofrece la otra forma de hacer lo mismo: el botón "Ver mi siguiente clase" lleva a Hoy, que siempre dice cuál es la siguiente clase y en cuánto tiempo empieza.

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
- **Se compila para Android 16** (`targetSdkVersion = 36` en `android/variables.gradle`). Con Android 17 como objetivo, el sistema pide un permiso extra de "red local" y sin él la app no llega a la compu del servicio en el mismo Wi-Fi.

## Estructura

```
movil/
  capacitor.config.ts     id de la app y CapacitorHttp
  android/                proyecto nativo (lo genera Capacitor)
  src/
    App.tsx               rutas: Entrar, las 4 pestañas y Ajustes
    tema.css              colores del portal
    compartido/           api, tipos, formato, Encabezado, estados (cargando, error, vacío), períodos
    sesion/               entrar, salir, sesión vencida
    horario/              servicio, useHorario y los días de la semana (lo usan Hoy, Horario y los recordatorios)
    avisos/  pagos/       servicio y hook de cada uno, copiados del portal
    recordatorios/        servicio de notificaciones y GestorRecordatorios (los reprograma al abrir la app)
    paginas/              Entrar, Hoy, Horario, Avisos, Pagos, Ajustes
```
