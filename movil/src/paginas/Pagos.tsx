import { IonContent, IonPage } from '@ionic/react';
import Encabezado from '../compartido/Encabezado';
import Pendiente from '../compartido/Pendiente';

// Jesús: el estado de cuenta, con GET /alumnos/yo/pagos. Solo se consulta; no se paga.
export default function Pagos() {
  return (
    <IonPage>
      <Encabezado titulo="Pagos" />
      <IonContent className="ion-padding">
        <Pendiente que="Aquí va tu estado de cuenta." quien="Jesús" />
      </IonContent>
    </IonPage>
  );
}
