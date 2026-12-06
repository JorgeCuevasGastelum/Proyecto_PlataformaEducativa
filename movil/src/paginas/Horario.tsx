import {
  IonButton,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  type RefresherEventDetail,
} from '@ionic/react';
import { useState } from 'react';
import Encabezado from '../compartido/Encabezado';
import { DIAS_DE_LA_SEMANA, NOMBRE_DEL_DIA, horaDesdeMinutos } from '../compartido/formato';
import type { DiaSemana } from '../compartido/tipos';
import { hoy, renglonesDelDia } from '../horario/dias';
import { useHorario } from '../horario/useHorario';
import '../horario/horario.css';

const ETIQUETA_DEL_DIA: Record<DiaSemana, string> = {
  lunes: 'Lun',
  martes: 'Mar',
  miercoles: 'Mié',
  jueves: 'Jue',
  viernes: 'Vie',
  sabado: 'Sáb',
};

function diaInicial(): DiaSemana {
  const dia = hoy();
  if (dia === 'domingo') return 'lunes';
  return dia;
}

export default function Horario() {
  const { renglones, cargando, error, recargar } = useHorario();
  const [dia, setDia] = useState<DiaSemana>(diaInicial);

  async function actualizar(e: CustomEvent<RefresherEventDetail>) {
    await recargar();
    e.detail.complete();
  }

  const delDia = renglonesDelDia(renglones, dia);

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
  } else if (renglones.length === 0) {
    contenido = (
      <div className="estado">
        <IonText color="medium">
          <p>Todavía no tienes materias inscritas, por eso no hay clases.</p>
        </IonText>
      </div>
    );
  } else if (delDia.length === 0) {
    contenido = (
      <div className="estado">
        <IonText color="medium">
          <p>El {NOMBRE_DEL_DIA[dia].toLowerCase()} no tienes clases.</p>
        </IonText>
      </div>
    );
  } else {
    contenido = (
      <IonList>
        {delDia.map((r) => (
          <IonItem key={`${r.minutoInicio}-${r.grupoClave}`}>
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
    );
  }

  return (
    <IonPage>
      <Encabezado titulo="Horario" />
      <IonContent className="ion-padding">
        <IonRefresher slot="fixed" onIonRefresh={actualizar}>
          <IonRefresherContent />
        </IonRefresher>

        <IonSegment
          className="dias"
          value={dia}
          scrollable
          onIonChange={(e) => setDia(e.detail.value as DiaSemana)}
        >
          {DIAS_DE_LA_SEMANA.map((d) => (
            <IonSegmentButton key={d} value={d}>
              <IonLabel>{ETIQUETA_DEL_DIA[d]}</IonLabel>
            </IonSegmentButton>
          ))}
        </IonSegment>

        {contenido}
      </IonContent>
    </IonPage>
  );
}
