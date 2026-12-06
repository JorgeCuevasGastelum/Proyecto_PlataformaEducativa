import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  type RefresherEventDetail,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import Encabezado from '../compartido/Encabezado';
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

function buscarSiguiente(clases: RenglonDeHorario[], ahora: number): RenglonDeHorario | null {
  for (const clase of clases) {
    if (clase.minutoInicio > ahora) return clase;
  }
  return null;
}

export default function Hoy() {
  const { renglones, cargando, error, recargar } = useHorario();
  const [ahora, setAhora] = useState(minutoActual);

  useEffect(() => {
    const reloj = setInterval(() => setAhora(minutoActual()), 60000);
    return () => clearInterval(reloj);
  }, []);

  async function actualizar(e: CustomEvent<RefresherEventDetail>) {
    setAhora(minutoActual());
    await recargar();
    e.detail.complete();
  }

  const clases = renglonesDelDia(renglones, hoy());
  const siguiente = buscarSiguiente(clases, ahora);

  let contenido;
  if (cargando && renglones.length === 0) {
    contenido = (
      <div className="estado">
        <IonSpinner />
      </div>
    );
  } else if (error) {
    contenido = (
      <div className="estado">
        <p className="mensaje mensaje--error">{error}</p>
        <IonButton onClick={recargar}>Reintentar</IonButton>
      </div>
    );
  } else if (clases.length === 0) {
    contenido = (
      <div className="estado">
        <IonText color="medium">
          <p>Hoy no tienes clases.</p>
        </IonText>
        <IonButton fill="outline" routerLink="/tabs/horario">
          Ver horario
        </IonButton>
      </div>
    );
  } else {
    contenido = (
      <>
        {siguiente ? (
          <IonCard className="siguiente" color="primary">
            <IonCardHeader>
              <IonCardSubtitle>Siguiente clase</IonCardSubtitle>
            </IonCardHeader>
            <IonCardContent>
              <div className="siguiente__hora">{horaDesdeMinutos(siguiente.minutoInicio)}</div>
              <p>
                {siguiente.materiaNombre} · {cuantoFalta(siguiente.minutoInicio - ahora)} · {siguiente.maestroNombre}
              </p>
            </IonCardContent>
          </IonCard>
        ) : (
          <p className="mensaje mensaje--info">Ya no tienes más clases hoy.</p>
        )}

        <IonList>
          {clases.map((r) => (
            <IonItem key={`${r.minutoInicio}-${r.grupoClave}`} className={r.minutoFin <= ahora ? 'clase--pasada' : ''}>
              <div slot="start" className="clase__hora">
                {horaDesdeMinutos(r.minutoInicio)}
              </div>
              <IonLabel>
                <h2>{r.materiaNombre}</h2>
                <p>
                  Hasta las {horaDesdeMinutos(r.minutoFin)} · Grupo {r.grupoClave} · {r.maestroNombre}
                </p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </>
    );
  }

  return (
    <IonPage>
      <Encabezado titulo="Hoy" />
      <IonContent className="ion-padding">
        <IonRefresher slot="fixed" onIonRefresh={actualizar}>
          <IonRefresherContent />
        </IonRefresher>

        {contenido}
      </IonContent>
    </IonPage>
  );
}
