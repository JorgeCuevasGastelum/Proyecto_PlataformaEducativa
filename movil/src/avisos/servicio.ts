// Copia de portal/src/avisos/servicio.ts.
import { pedir } from '../compartido/api';
import type { Aviso } from '../compartido/tipos';

export function traerAvisos(periodoId: number) {
  return pedir<Aviso[]>('get', `/avisos?periodoId=${periodoId}`);
}
