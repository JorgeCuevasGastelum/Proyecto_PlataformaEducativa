import { IonText } from '@ionic/react';

// Relleno de las pestañas que todavía no están hechas. Se borra al hacer cada una.
export default function Pendiente({ que, quien }: { que: string; quien: string }) {
  return (
    <div className="pendiente">
      <IonText color="medium">
        <p>{que}</p>
        <p className="pendiente__quien">Pantalla pendiente · {quien}</p>
      </IonText>
    </div>
  );
}
