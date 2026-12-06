import { pedir } from '../compartido/api';
import type { RenglonDeHorario } from '../compartido/tipos';

export function traerHorario() {
  return pedir<RenglonDeHorario[]>('get', '/alumnos/yo/horario');
}
