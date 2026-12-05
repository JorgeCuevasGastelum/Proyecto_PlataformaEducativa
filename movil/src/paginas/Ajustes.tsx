import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { servidorActual } from '../compartido/api';
import { useSesion } from '../sesion/SesionContext';

export default function Ajustes() {
  const { usuario, salir } = useSesion();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/hoy" text="Atrás" />
          </IonButtons>
          <IonTitle>Ajustes</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {/* Luis: aquí va la sección "Recordatorios" (interruptor, minutos antes y el plan B). */}

        <IonList inset>
          <IonListHeader>
            <IonLabel>Cuenta</IonLabel>
          </IonListHeader>
          <IonItem>
            <IonLabel>
              <p>Correo</p>
              <h2>{usuario?.correo}</h2>
            </IonLabel>
          </IonItem>
          <IonItem>
            <IonLabel>
              <p>Servidor</p>
              <h2>{servidorActual()}</h2>
            </IonLabel>
          </IonItem>
        </IonList>

        <div className="ion-padding">
          <IonButton expand="block" color="danger" fill="outline" onClick={salir}>
            Salir
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
