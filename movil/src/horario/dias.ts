import type { RenglonDeHorario } from '../compartido/tipos';

const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'] as const;
export const hoy = () => DIAS[new Date().getDay()];

export function renglonesDelDia(renglones: RenglonDeHorario[], dia: string): RenglonDeHorario[] {
  const delDia: RenglonDeHorario[] = [];
  for (const renglon of renglones) {
    if (renglon.diaSemana === dia) delDia.push(renglon);
  }
  delDia.sort(function (a, b) {
    return a.minutoInicio - b.minutoInicio;
  });
  return delDia;
}
