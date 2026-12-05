import { IonButton, IonButtons, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/react';
import { settingsOutline } from 'ionicons/icons';

// La barra de arriba de cada pestaña: el título y el engrane que abre Ajustes.
export default function Encabezado({ titulo }: { titulo: string }) {
  return (
    <IonHeader>
      <IonToolbar>
        <IonTitle>{titulo}</IonTitle>
        <IonButtons slot="end">
          <IonButton routerLink="/ajustes" aria-label="Ajustes">
            <IonIcon slot="icon-only" icon={settingsOutline} />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>
  );
}
