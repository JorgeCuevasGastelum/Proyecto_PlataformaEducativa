import { IonContent, IonPage } from '@ionic/react';
import Encabezado from '../compartido/Encabezado';
import Pendiente from '../compartido/Pendiente';

// Jesús: los avisos del período con carga abierta, con GET /avisos?periodoId=.
export default function Avisos() {
  return (
    <IonPage>
      <Encabezado titulo="Avisos" />
      <IonContent className="ion-padding">
        <Pendiente que="Aquí van los avisos de la escuela." quien="Jesús" />
      </IonContent>
    </IonPage>
  );
}
