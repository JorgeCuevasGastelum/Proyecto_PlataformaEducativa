import { useCallback, useEffect, useState } from 'react';
import { mensajeDeError } from '../compartido/api';
import type { RenglonDeHorario } from '../compartido/tipos';
import { traerHorario } from './servicio';

export function useHorario() {
  const [renglones, setRenglones] = useState<RenglonDeHorario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const lista = await traerHorario();
      setRenglones(lista);
    } catch (e) {
      setError(mensajeDeError(e, 'No se pudo obtener tu horario.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { renglones, cargando, error, recargar };
}
