import { IonButton, IonSpinner } from '@ionic/react';
import './estados.css';

// Lo que se ve mientras llega la información, si falla, o si no hay nada que mostrar.
// Lo pueden usar todas las pestañas.

export function Cargando() {
  return (
    <div className="estado">
      <IonSpinner />
    </div>
  );
}

export function MensajeError({ mensaje, onReintentar }: { mensaje: string; onReintentar: () => void }) {
  return (
    <div className="estado estado--error">
      <p className="mensaje mensaje--error">{mensaje}</p>
      <IonButton color="danger" onClick={onReintentar}>
        Reintentar
      </IonButton>
    </div>
  );
}

export function Vacio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="estado">
      <h2 className="estado__titulo">{titulo}</h2>
      <p className="estado__texto">{texto}</p>
    </div>
  );
}
