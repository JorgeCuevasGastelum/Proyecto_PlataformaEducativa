import { useEffect, useState } from 'react';
import { useHorario } from '../horario/useHorario';
import { useSesion } from '../sesion/SesionContext';
import {
  cancelarRecordatorios,
  EVENTO_PREFERENCIAS_RECORDATORIOS,
  guardarPreferenciasRecordatorios,
  leerPreferenciasRecordatorios,
  publicarEstadoRecordatorios,
  publicarPreferenciasRecordatorios,
  sincronizarRecordatorios,
  type PreferenciasRecordatorios,
} from './servicio';

export default function GestorRecordatorios() {
  const { usuario } = useSesion();
  const [preferencias, setPreferencias] = useState(leerPreferenciasRecordatorios);

  useEffect(() => {
    const actualizar = () => setPreferencias(leerPreferenciasRecordatorios());
    window.addEventListener(EVENTO_PREFERENCIAS_RECORDATORIOS, actualizar);
    return () => window.removeEventListener(EVENTO_PREFERENCIAS_RECORDATORIOS, actualizar);
  }, []);

  useEffect(() => {
    if (usuario && preferencias.activo) return;

    void cancelarRecordatorios().then((resultado) => {
      if (resultado.estado === 'error') publicarEstadoRecordatorios(resultado);
    });
  }, [usuario, preferencias.activo]);

  if (!usuario || !preferencias.activo) return null;

  return <Planificador preferencias={preferencias} />;
}

function Planificador({ preferencias }: { preferencias: PreferenciasRecordatorios }) {
  const { renglones, cargando, error, recargar } = useHorario();

  useEffect(() => {
    let recargaPendiente: number | undefined;
    const alVolver = () => {
      if (document.visibilityState !== 'visible' || recargaPendiente !== undefined) return;
      // Android puede emitir visibilitychange y focus al reanudar; agrúpalos en una consulta.
      recargaPendiente = window.setTimeout(() => {
        recargaPendiente = undefined;
        recargar();
      }, 250);
    };
    document.addEventListener('visibilitychange', alVolver);
    window.addEventListener('focus', alVolver);
    return () => {
      if (recargaPendiente !== undefined) window.clearTimeout(recargaPendiente);
      document.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('focus', alVolver);
    };
  }, [recargar]);

  useEffect(() => {
    if (cargando || error) return;

    let vigente = true;
    void sincronizarRecordatorios(renglones, preferencias.minutosAntes).then((resultado) => {
      if (!vigente) return;
      publicarEstadoRecordatorios(resultado);

      if (resultado.estado === 'sin-permiso' || resultado.estado === 'no-disponible') {
        const preferenciasApagadas = { ...preferencias, activo: false };
        if (guardarPreferenciasRecordatorios(preferenciasApagadas)) {
          publicarPreferenciasRecordatorios();
        }
      }
    });

    return () => {
      vigente = false;
    };
  }, [renglones, cargando, error, preferencias]);

  useEffect(() => {
    if (error) {
      publicarEstadoRecordatorios({
        estado: 'error',
        mensaje: 'No se pudo actualizar el horario. La app mostrará la siguiente clase en Mi día cuando el servicio responda.',
      });
    }
  }, [error]);

  return null;
}
