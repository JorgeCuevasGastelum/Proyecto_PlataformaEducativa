import {
  IonButton,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  type RefresherCustomEvent,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import Encabezado from '../compartido/Encabezado';
import { Cargando, MensajeError, Vacio } from '../compartido/Estados';
import { horaDesdeMinutos } from '../compartido/formato';
import type { RenglonDeHorario } from '../compartido/tipos';
import { hoy, renglonesDelDia } from '../horario/dias';
import { useHorario } from '../horario/useHorario';
import '../horario/horario.css';

function minutoActual(): number {
  const ahora = new Date();
  return ahora.getHours() * 60 + ahora.getMinutes();
}

function cuantoFalta(minutos: number): string {
  if (minutos < 60) return `en ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (resto === 0) return `en ${horas} h`;
  return `en ${horas} h ${resto} min`;
}

function buscarEnCurso(clases: RenglonDeHorario[], ahora: number): RenglonDeHorario | null {
  for (const clase of clases) {
    if (clase.minutoInicio <= ahora && ahora < clase.minutoFin) return clase;
  }
  return null;
}

function buscarSiguiente(clases: RenglonDeHorario[], ahora: number): RenglonDeHorario | null {
  for (const clase of clases) {
    if (clase.minutoInicio > ahora) return clase;
  }
  return null;
}

export default function Hoy() {
  const { renglones, cargando, error, recargar } = useHorario();
  const [ahora, setAhora] = useState(minutoActual);

  // Cada minuto se vuelve a calcular cuál es la clase en curso y cuánto falta para la siguiente.
  useEffect(() => {
    const reloj = setInterval(() => setAhora(minutoActual()), 60000);
    return () => clearInterval(reloj);
  }, []);

  function actualizar(e: RefresherCustomEvent) {
    setAhora(minutoActual());
    recargar();
    e.detail.complete();
  }

  const clases = renglonesDelDia(renglones, hoy());
  const enCurso = buscarEnCurso(clases, ahora);
  const siguiente = buscarSiguiente(clases, ahora);

  let contenido;
  if (cargando) {
    contenido = <Cargando />;
  } else if (error) {
    contenido = <MensajeError mensaje={error} onReintentar={recargar} />;
  } else if (clases.length === 0) {
    contenido = (
      <Vacio titulo="Hoy no tienes clases" texto="Revisa tu horario para ver el resto de la semana.">
        <IonButton fill="outline" routerLink="/tabs/horario">
          Ver horario
        </IonButton>
      </Vacio>
    );
  } else {
    let resumen = (
      <>
        <p className="hoy__etiqueta">Por hoy</p>
        <p className="hoy__principal">Ya terminaste</p>
        <p className="hoy__detalle">No tienes más clases hoy.</p>
      </>
    );
    if (enCurso) {
      resumen = (
        <>
          <p className="hoy__etiqueta">En clase ahora</p>
          <p className="hoy__principal">{enCurso.materiaNombre}</p>
          <p className="hoy__detalle">
            Termina a las {horaDesdeMinutos(enCurso.minutoFin)} · {enCurso.maestroNombre}
          </p>
        </>
      );
    } else if (siguiente) {
      resumen = (
        <>
          <p className="hoy__etiqueta">Siguiente clase · {cuantoFalta(siguiente.minutoInicio - ahora)}</p>
          <p className="hoy__principal">{siguiente.materiaNombre}</p>
          <p className="hoy__detalle">
            A las {horaDesdeMinutos(siguiente.minutoInicio)} · Grupo {siguiente.grupoClave} · {siguiente.maestroNombre}
          </p>
        </>
      );
    }

    contenido = (
      <>
        <div className="hoy__resumen">{resumen}</div>

        <h2 className="seccion">Clases de hoy</h2>
        <IonList inset>
          {clases.map((r) => (
            <IonItem key={`${r.minutoInicio}-${r.grupoClave}`} className={r.minutoFin <= ahora ? 'clase--pasada' : ''}>
              <div slot="start" className="clase__hora">
                {horaDesdeMinutos(r.minutoInicio)}
              </div>
              <IonLabel>
                <h2 className="clase__materia">{r.materiaNombre}</h2>
                <p>
                  Hasta las {horaDesdeMinutos(r.minutoFin)} · Grupo {r.grupoClave} · {r.maestroNombre}
                </p>
              </IonLabel>
              {r === enCurso && (
                <span slot="end" className="etiqueta etiqueta--azul">
                  Ahora
                </span>
              )}
            </IonItem>
          ))}
        </IonList>
      </>
    );
  }

  return (
    <IonPage>
      <Encabezado titulo="Hoy" />
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={actualizar}>
          <IonRefresherContent />
        </IonRefresher>

        {contenido}
      </IonContent>
    </IonPage>
  );
}
