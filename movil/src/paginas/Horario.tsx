import { IonContent, IonPage } from '@ionic/react';
import Encabezado from '../compartido/Encabezado';
import Pendiente from '../compartido/Pendiente';

// Katia: el horario de la semana por día, con GET /alumnos/yo/horario.
export default function Horario() {
  return (
    <IonPage>
      <Encabezado titulo="Horario" />
      <IonContent className="ion-padding">
        <Pendiente que="Aquí va tu horario de la semana." quien="Katia" />
      </IonContent>
    </IonPage>
  );
}
