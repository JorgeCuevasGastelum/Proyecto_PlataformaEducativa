import { useEffect } from 'react';
import { useHorario } from '../horario/useHorario';
import { useSesion } from '../sesion/SesionContext';
import { cancelarRecordatorios, guardarPreferencias, leerPreferencias, programarRecordatorios } from './servicio';

// Va en App.tsx y no se ve. Al abrir la app con sesión y los recordatorios prendidos,
// los vuelve a programar con el horario de ese momento (por si se inscribió o dio de baja
// una materia). Cuando ya no hay sesión, los cancela.
export default function GestorRecordatorios() {
  const { usuario } = useSesion();

  useEffect(() => {
    if (!usuario) cancelarRecordatorios();
  }, [usuario]);

  if (!usuario || !leerPreferencias().activo) return null;
  return <Reprogramar />;
}

function Reprogramar() {
  const { renglones, cargando, error } = useHorario();

  useEffect(() => {
    if (cargando || error) return;
    const preferencias = leerPreferencias();
    programarRecordatorios(renglones, preferencias.minutosAntes).then((estado) => {
      // Si quitó el permiso desde el teléfono, se apaga el interruptor y Ajustes lo explica.
      if (estado === 'sin-permiso') guardarPreferencias({ ...preferencias, activo: false });
    });
  }, [renglones, cargando, error]);

  return null;
}
