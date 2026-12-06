import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  type RefresherCustomEvent,
} from '@ionic/react';
import { useState } from 'react';
import { useAvisos } from '../avisos/useAvisos';
import Encabezado from '../compartido/Encabezado';
import { Cargando, MensajeError, Vacio } from '../compartido/Estados';
import { fecha } from '../compartido/formato';
import { periodoAbierto } from '../compartido/periodos';
import type { Aviso } from '../compartido/tipos';
import { usePeriodos } from '../compartido/usePeriodos';
import '../avisos/avisos.css';

// Los avisos del período con carga abierta. En el teléfono no se elige período como
// en el portal: lo que le sirve al alumno es lo de ahora.
export default function Avisos() {
  const periodos = usePeriodos();
  const abierto = periodoAbierto(periodos.periodos);
  const { avisos, cargando, error, reintentar } = useAvisos(abierto ? abierto.id : null);

  const [elegido, setElegido] = useState<Aviso | null>(null);

  function recargar(e: RefresherCustomEvent) {
    if (periodos.error) periodos.reintentar();
    else reintentar();
    e.detail.complete();
  }

  let contenido;
  if (periodos.cargando || cargando) {
    contenido = <Cargando />;
  } else if (periodos.error) {
    contenido = <MensajeError mensaje={periodos.error} onReintentar={periodos.reintentar} />;
  } else if (error) {
    contenido = <MensajeError mensaje={error} onReintentar={reintentar} />;
  } else if (!abierto) {
    contenido = <Vacio titulo="No hay un período abierto" texto="Los avisos aparecen cuando control escolar abre la carga." />;
  } else if (avisos.length === 0) {
    contenido = <Vacio titulo="Sin avisos" texto={`Control escolar no ha publicado avisos en ${abierto.clave}.`} />;
  } else {
    contenido = (
      <IonList inset>
        {avisos.map((a) => (
          <IonItem key={a.id} button detail onClick={() => setElegido(a)}>
            <IonLabel>
              <p className="aviso__fecha">{fecha(a.fechaPublicacion)}</p>
              <h2 className="aviso__titulo">{a.titulo}</h2>
              <p className="aviso__resumen">{a.contenido}</p>
            </IonLabel>
          </IonItem>
        ))}
      </IonList>
    );
  }

  return (
    <IonPage>
      <Encabezado titulo={abierto ? `Avisos ${abierto.clave}` : 'Avisos'} />
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={recargar}>
          <IonRefresherContent />
        </IonRefresher>

        {contenido}

        <IonModal isOpen={elegido !== null} onDidDismiss={() => setElegido(null)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Aviso</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setElegido(null)}>Cerrar</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            {elegido && (
              <article className="aviso-detalle">
                <p className="aviso__fecha">{fecha(elegido.fechaPublicacion)}</p>
                <h1>{elegido.titulo}</h1>
                <p className="aviso-detalle__texto">{elegido.contenido}</p>
              </article>
            )}
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
}
