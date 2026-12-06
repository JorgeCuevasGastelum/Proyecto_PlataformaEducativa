// Copia de portal/src/pagos/servicio.ts, solo la consulta: en la app no se paga.
import { pedir } from '../compartido/api';
import type { Pago } from '../compartido/tipos';

export function traerPagos() {
  return pedir<Pago[]>('get', '/alumnos/yo/pagos');
}
