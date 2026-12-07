import { Capacitor } from '@capacitor/core';
import { LocalNotifications, Weekday } from '@capacitor/local-notifications';
import type { DiaSemana, RenglonDeHorario } from '../compartido/tipos';

// Cómo terminó cada intento. Ajustes muestra un mensaje distinto para cada caso que no es "listo".
export type EstadoRecordatorios = 'listo' | 'sin-permiso' | 'no-disponible' | 'error';

export interface Preferencias {
  activo: boolean;
  minutosAntes: number;
}

export const MINUTOS_PERMITIDOS = [10, 15, 30];

const CLAVE = 'recordatorios';

// El plugin cuenta los días de domingo = 1 a sábado = 7.
const DIA_DEL_PLUGIN: Record<DiaSemana, Weekday> = {
  lunes: Weekday.Monday,
  martes: Weekday.Tuesday,
  miercoles: Weekday.Wednesday,
  jueves: Weekday.Thursday,
  viernes: Weekday.Friday,
  sabado: Weekday.Saturday,
};

export function leerPreferencias(): Preferencias {
  const guardadas = localStorage.getItem(CLAVE);
  if (!guardadas) return { activo: false, minutosAntes: 10 };
  return JSON.parse(guardadas);
}

export function guardarPreferencias(preferencias: Preferencias) {
  localStorage.setItem(CLAVE, JSON.stringify(preferencias));
}

// En el navegador (ionic serve) no hay notificaciones locales: solo en la app instalada.
function hayNotificaciones(): boolean {
  return Capacitor.isNativePlatform();
}

// Se llama solo cuando el alumno prende el interruptor: ahí es cuando se le pide el permiso.
export async function pedirPermiso(): Promise<EstadoRecordatorios> {
  if (!hayNotificaciones()) return 'no-disponible';
  try {
    const permiso = await LocalNotifications.requestPermissions();
    return permiso.display === 'granted' ? 'listo' : 'sin-permiso';
  } catch {
    return 'error';
  }
}

// Revisa sin preguntar, por si el alumno quitó el permiso desde los ajustes del teléfono.
export async function revisarPermiso(): Promise<EstadoRecordatorios> {
  if (!hayNotificaciones()) return 'no-disponible';
  try {
    const permiso = await LocalNotifications.checkPermissions();
    return permiso.display === 'granted' ? 'listo' : 'sin-permiso';
  } catch {
    return 'error';
  }
}

export async function cancelarRecordatorios() {
  if (!hayNotificaciones()) return;
  try {
    const pendientes = await LocalNotifications.getPending();
    if (pendientes.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pendientes.notifications });
    }
  } catch {
    // Si no se pudieron cancelar no hay nada más que hacer; la app sigue normal.
  }
}

// Borra los recordatorios que había y programa uno por clase, cada semana,
// "minutosAntes" antes de que empiece.
export async function programarRecordatorios(renglones: RenglonDeHorario[], minutosAntes: number): Promise<EstadoRecordatorios> {
  const permiso = await revisarPermiso();
  if (permiso !== 'listo') return permiso;

  try {
    await cancelarRecordatorios();

    const notificaciones = [];
    for (let i = 0; i < renglones.length; i++) {
      const clase = renglones[i];
      let dia = DIA_DEL_PLUGIN[clase.diaSemana];
      let minuto = clase.minutoInicio - minutosAntes;
      // Una clase a las 00:05 con aviso de 10 minutos se avisa el día anterior.
      if (minuto < 0) {
        minuto += 24 * 60;
        dia = dia === Weekday.Sunday ? Weekday.Saturday : dia - 1;
      }

      notificaciones.push({
        id: i + 1,
        title: `${clase.materiaNombre} en ${minutosAntes} min`,
        body: `Grupo ${clase.grupoClave} · ${clase.maestroNombre}`,
        schedule: { on: { weekday: dia, hour: Math.floor(minuto / 60), minute: minuto % 60 }, allowWhileIdle: true },
      });
    }

    if (notificaciones.length > 0) {
      await LocalNotifications.schedule({ notifications: notificaciones });
    }
    return 'listo';
  } catch {
    return 'error';
  }
}

// El botón "Probar recordatorio": uno que llega a los 5 segundos.
export async function probarRecordatorio(): Promise<EstadoRecordatorios> {
  const permiso = await revisarPermiso();
  if (permiso !== 'listo') return permiso;

  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 999,
          title: 'Recordatorio de prueba',
          body: 'Así te vamos a avisar antes de cada clase.',
          schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
        },
      ],
    });
    return 'listo';
  } catch {
    return 'error';
  }
}
