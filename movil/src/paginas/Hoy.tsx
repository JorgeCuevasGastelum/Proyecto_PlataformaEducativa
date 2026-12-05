import { IonContent, IonPage } from '@ionic/react';
import Encabezado from '../compartido/Encabezado';
import Pendiente from '../compartido/Pendiente';

// Katia: las clases de hoy y la siguiente, con GET /alumnos/yo/horario.
export default function Hoy() {
  return (
    <IonPage>
      <Encabezado titulo="Hoy" />
      <IonContent className="ion-padding">
        <Pendiente que="Aquí van tus clases de hoy y la siguiente." quien="Katia" />
      </IonContent>
    </IonPage>
  );
}
