import { Capacitor } from '@capacitor/core';
import { LocalNotifications, Weekday } from '@capacitor/local-notifications';
import type { DiaSemana, RenglonDeHorario } from '../compartido/tipos';

const CLAVE_PREFERENCIAS = 'recordatorios-preferencias';
const CLAVE_ULTIMO_ESTADO = 'recordatorios-ultimo-estado';
export const EVENTO_PREFERENCIAS_RECORDATORIOS = 'recordatorios-preferencias-cambiadas';
export const EVENTO_ESTADO_RECORDATORIOS = 'recordatorios-estado-cambiado';
export const MINUTOS_ANTES_PERMITIDOS = [10, 15, 30] as const;

export interface PreferenciasRecordatorios {
  activo: boolean;
  minutosAntes: (typeof MINUTOS_ANTES_PERMITIDOS)[number];
}

export type ResultadoRecordatorios =
  | { estado: 'listo' }
  | { estado: 'sin-permiso'; mensaje: string }
  | { estado: 'no-disponible'; mensaje: string }
  | { estado: 'error'; mensaje: string };

export type EstadoPersistidoRecordatorios = Exclude<ResultadoRecordatorios['estado'], 'listo'>;

const PREFERENCIAS_INICIALES: PreferenciasRecordatorios = {
  activo: false,
  minutosAntes: 10,
};

const DIA_A_WEEKDAY: Record<DiaSemana, Weekday> = {
  lunes: Weekday.Monday,
  martes: Weekday.Tuesday,
  miercoles: Weekday.Wednesday,
  jueves: Weekday.Thursday,
  viernes: Weekday.Friday,
  sabado: Weekday.Saturday,
};

function esMinutoPermitido(valor: unknown): valor is PreferenciasRecordatorios['minutosAntes'] {
  return MINUTOS_ANTES_PERMITIDOS.includes(valor as PreferenciasRecordatorios['minutosAntes']);
}

export function leerPreferenciasRecordatorios(): PreferenciasRecordatorios {
  try {
    const guardadas = localStorage.getItem(CLAVE_PREFERENCIAS);
    if (!guardadas) return { ...PREFERENCIAS_INICIALES };

    const valor = JSON.parse(guardadas) as Partial<PreferenciasRecordatorios>;
    return {
      activo: valor.activo === true,
      minutosAntes: esMinutoPermitido(valor.minutosAntes)
        ? valor.minutosAntes
        : PREFERENCIAS_INICIALES.minutosAntes,
    };
  } catch {
    return { ...PREFERENCIAS_INICIALES };
  }
}

export function guardarPreferenciasRecordatorios(preferencias: PreferenciasRecordatorios): boolean {
  try {
    localStorage.setItem(
      CLAVE_PREFERENCIAS,
      JSON.stringify({
        activo: preferencias.activo === true,
        minutosAntes: esMinutoPermitido(preferencias.minutosAntes)
          ? preferencias.minutosAntes
          : PREFERENCIAS_INICIALES.minutosAntes,
      }),
    );
    return true;
  } catch {
    return false;
  }
}

export function publicarPreferenciasRecordatorios() {
  window.dispatchEvent(new Event(EVENTO_PREFERENCIAS_RECORDATORIOS));
}

export function leerUltimoEstadoRecordatorios(): EstadoPersistidoRecordatorios | null {
  try {
    const estado = localStorage.getItem(CLAVE_ULTIMO_ESTADO);
    return estado === 'sin-permiso' || estado === 'no-disponible' || estado === 'error'
      ? estado
      : null;
  } catch {
    return null;
  }
}

export function publicarEstadoRecordatorios(resultado: ResultadoRecordatorios) {
  try {
    if (resultado.estado === 'listo') localStorage.removeItem(CLAVE_ULTIMO_ESTADO);
    else localStorage.setItem(CLAVE_ULTIMO_ESTADO, resultado.estado);
  } catch {
    // El estado visual sigue funcionando aunque el navegador no permita guardarlo.
  }
  window.dispatchEvent(new CustomEvent<ResultadoRecordatorios>(EVENTO_ESTADO_RECORDATORIOS, {
    detail: resultado,
  }));
}

function resultadoError(error: unknown, mensaje: string): ResultadoRecordatorios {
  const detalle = error instanceof Error && error.message ? ` ${error.message}` : '';
  return { estado: 'error', mensaje: `${mensaje}${detalle}` };
}

export async function solicitarPermisoRecordatorios(): Promise<ResultadoRecordatorios> {
  if (!Capacitor.isNativePlatform()) {
    return {
      estado: 'no-disponible',
      mensaje: 'Los recordatorios locales solo funcionan en la aplicación instalada en el teléfono.',
    };
  }

  try {
    const actual = await LocalNotifications.checkPermissions();
    if (actual.display === 'granted') return { estado: 'listo' };

    const solicitado = await LocalNotifications.requestPermissions();
    return solicitado.display === 'granted'
      ? { estado: 'listo' }
      : {
          estado: 'sin-permiso',
          mensaje: 'No se autorizó el envío de notificaciones.',
        };
  } catch (error) {
    return resultadoError(error, 'No se pudo solicitar el permiso de notificaciones.');
  }
}

export async function comprobarPermisoRecordatorios(): Promise<ResultadoRecordatorios> {
  if (!Capacitor.isNativePlatform()) {
    return {
      estado: 'no-disponible',
      mensaje: 'Los recordatorios locales solo funcionan en la aplicación instalada en el teléfono.',
    };
  }

  try {
    const permiso = await LocalNotifications.checkPermissions();
    return permiso.display === 'granted'
      ? { estado: 'listo' }
      : {
          estado: 'sin-permiso',
          mensaje: 'El teléfono no permite mostrar notificaciones para esta aplicación.',
        };
  } catch (error) {
    return resultadoError(error, 'No se pudo comprobar el permiso de notificaciones.');
  }
}

// Las operaciones de agenda se serializan para que apagar el interruptor o cerrar
// sesión siempre cancele lo que haya terminado de programarse antes.
let colaNotificaciones: Promise<void> = Promise.resolve();

function encolar<T>(operacion: () => Promise<T>): Promise<T> {
  const resultado = colaNotificaciones.then(operacion, operacion);
  colaNotificaciones = resultado.then(() => undefined, () => undefined);
  return resultado;
}

async function cancelarPendientes() {
  const pendientes = await LocalNotifications.getPending();
  if (pendientes.notifications.length === 0) return;

  await LocalNotifications.cancel({
    notifications: pendientes.notifications.map(({ id }) => ({ id })),
  });
}

function horarioDelRecordatorio(dia: Weekday, minutoInicio: number, minutosAntes: number) {
  let diaIndice = dia - 1; // Weekday usa domingo = 1 y sábado = 7.
  let minuto = minutoInicio - minutosAntes;

  while (minuto < 0) {
    minuto += 24 * 60;
    diaIndice = (diaIndice + 6) % 7;
  }
  while (minuto >= 24 * 60) {
    minuto -= 24 * 60;
    diaIndice = (diaIndice + 1) % 7;
  }

  return {
    weekday: (diaIndice + 1) as Weekday,
    hour: Math.floor(minuto / 60),
    minute: minuto % 60,
  };
}

export function sincronizarRecordatorios(
  renglones: RenglonDeHorario[],
  minutosAntes: PreferenciasRecordatorios['minutosAntes'],
): Promise<ResultadoRecordatorios> {
  if (!Capacitor.isNativePlatform()) {
    return Promise.resolve({
      estado: 'no-disponible',
      mensaje: 'Los recordatorios locales solo funcionan en la aplicación instalada en el teléfono.',
    });
  }

  return encolar(async () => {
    try {
      const permiso = await LocalNotifications.checkPermissions();
      if (permiso.display !== 'granted') {
        return {
          estado: 'sin-permiso',
          mensaje: 'El teléfono no permite mostrar notificaciones para esta aplicación.',
        };
      }

      await cancelarPendientes();

      const notificaciones = renglones.flatMap((renglon, indice) => {
        const dia = DIA_A_WEEKDAY[renglon.diaSemana];
        if (dia === undefined || !Number.isInteger(renglon.minutoInicio)) return [];

        const horario = horarioDelRecordatorio(dia, renglon.minutoInicio, minutosAntes);
        return [{
          id: 50000 + indice,
          title: `${renglon.materiaNombre} en ${minutosAntes} min`,
          body: `Grupo: ${renglon.grupoClave} · Docente: ${renglon.maestroNombre}`,
          schedule: {
            on: {
              weekday: horario.weekday,
              hour: horario.hour,
              minute: horario.minute,
            },
            allowWhileIdle: true,
          },
        }];
      });

      if (notificaciones.length > 0) {
        await LocalNotifications.schedule({ notifications: notificaciones });
      }
      return { estado: 'listo' };
    } catch (error) {
      return resultadoError(error, 'No se pudieron programar los recordatorios.');
    }
  });
}

export function enviarRecordatorioDePrueba(): Promise<ResultadoRecordatorios> {
  if (!Capacitor.isNativePlatform()) {
    return Promise.resolve({
      estado: 'no-disponible',
      mensaje: 'Los recordatorios locales solo funcionan en la aplicación instalada en el teléfono.',
    });
  }

  return encolar(async () => {
    try {
      const permiso = await LocalNotifications.checkPermissions();
      if (permiso.display !== 'granted') {
        return {
          estado: 'sin-permiso',
          mensaje: 'El teléfono no permite mostrar notificaciones para esta aplicación.',
        };
      }

      await LocalNotifications.schedule({
        notifications: [{
          id: 900000,
          title: 'Recordatorio de prueba',
          body: 'Las notificaciones de la aplicación están activas.',
          schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
        }],
      });
      return { estado: 'listo' };
    } catch (error) {
      return resultadoError(error, 'No se pudo programar el recordatorio de prueba.');
    }
  });
}

export function cancelarRecordatorios(): Promise<ResultadoRecordatorios> {
  if (!Capacitor.isNativePlatform()) return Promise.resolve({ estado: 'listo' });

  return encolar(async () => {
    try {
      await cancelarPendientes();
      return { estado: 'listo' };
    } catch (error) {
      return resultadoError(error, 'No se pudieron cancelar los recordatorios.');
    }
  });
}
