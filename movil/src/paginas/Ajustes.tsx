import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { servidorActual } from '../compartido/api';
import '../compartido/estados.css';
import { useHorario } from '../horario/useHorario';
import {
  MINUTOS_PERMITIDOS,
  cancelarRecordatorios,
  guardarPreferencias,
  leerPreferencias,
  pedirPermiso,
  probarRecordatorio,
  programarRecordatorios,
  revisarPermiso,
  type EstadoRecordatorios,
  type Preferencias,
} from '../recordatorios/servicio';
import { useSesion } from '../sesion/SesionContext';

// Lo que se le dice al alumno cuando los recordatorios no se pueden usar, y siempre
// con la otra forma de hacer la tarea: ver su siguiente clase en la pestaña Hoy.
const MENSAJE: Record<string, string> = {
  'sin-permiso':
    'Las notificaciones están desactivadas para esta app. Para activarlas, abre los Ajustes del teléfono, busca Plataforma Alumno y permite sus notificaciones.',
  'no-disponible': 'Los recordatorios solo funcionan en la app instalada en el teléfono.',
  error: 'No se pudieron programar los recordatorios. Intenta de nuevo más tarde.',
};

export default function Ajustes() {
  const { usuario, salir } = useSesion();
  const { renglones, cargando } = useHorario();

  const [preferencias, setPreferencias] = useState(leerPreferencias);
  const [problema, setProblema] = useState<EstadoRecordatorios | null>(null);
  const [ocupado, setOcupado] = useState(false);

  function cambiarPreferencias(nuevas: Preferencias) {
    guardarPreferencias(nuevas);
    setPreferencias(nuevas);
  }

  // Al entrar a Ajustes se revisa el permiso sin preguntar: si lo quitaron desde
  // el teléfono, se apaga el interruptor y se explica por qué.
  useEffect(() => {
    revisarPermiso().then((estado) => {
      if (estado === 'no-disponible') setProblema('no-disponible');
      if (estado === 'sin-permiso' && leerPreferencias().activo) {
        cambiarPreferencias({ ...leerPreferencias(), activo: false });
        setProblema('sin-permiso');
      }
    });
  }, []);

  async function cambiarInterruptor(prender: boolean) {
    setOcupado(true);
    setProblema(null);

    if (prender) {
      let estado = await pedirPermiso();
      if (estado === 'listo') estado = await programarRecordatorios(renglones, preferencias.minutosAntes);

      if (estado === 'listo') {
        cambiarPreferencias({ ...preferencias, activo: true });
      } else {
        cambiarPreferencias({ ...preferencias, activo: false });
        setProblema(estado);
      }
    } else {
      cambiarPreferencias({ ...preferencias, activo: false });
      await cancelarRecordatorios();
    }

    setOcupado(false);
  }

  async function cambiarMinutos(minutosAntes: number) {
    const nuevas = { ...preferencias, minutosAntes };
    cambiarPreferencias(nuevas);
    if (nuevas.activo) {
      const estado = await programarRecordatorios(renglones, minutosAntes);
      if (estado !== 'listo') setProblema(estado);
    }
  }

  async function probar() {
    const estado = await probarRecordatorio();
    setProblema(estado === 'listo' ? null : estado);
  }

  function salirYCancelar() {
    cancelarRecordatorios();
    salir();
  }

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
        <h2 className="seccion">Recordatorios</h2>
        <IonList inset>
          <IonItem>
            <IonToggle
              checked={preferencias.activo}
              disabled={ocupado || cargando || problema === 'no-disponible'}
              onIonChange={(e) => cambiarInterruptor(e.detail.checked)}
            >
              <IonLabel>
                <h2>Recordarme mis clases</h2>
                <p>Un aviso antes de cada clase.</p>
              </IonLabel>
            </IonToggle>
          </IonItem>
          <IonItem>
            <IonSelect
              label="Avisarme"
              value={preferencias.minutosAntes}
              interface="popover"
              disabled={problema === 'no-disponible'}
              onIonChange={(e) => cambiarMinutos(e.detail.value)}
            >
              {MINUTOS_PERMITIDOS.map((m) => (
                <IonSelectOption key={m} value={m}>
                  {m} minutos antes
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>
          {preferencias.activo && (
            <IonItem button detail={false} onClick={probar}>
              <IonLabel color="primary">Probar recordatorio (llega en 5 segundos)</IonLabel>
            </IonItem>
          )}
        </IonList>

        {problema && (
          <div className="ion-padding">
            <p className={problema === 'error' ? 'mensaje mensaje--error' : 'mensaje mensaje--info'}>
              {MENSAJE[problema]} Mientras tanto, en Hoy siempre ves cuál es tu siguiente clase.
            </p>
            <IonButton fill="outline" routerLink="/tabs/hoy">
              Ver mi siguiente clase
            </IonButton>
          </div>
        )}

        <h2 className="seccion">Cuenta</h2>
        <IonList inset>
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
          <IonButton expand="block" color="danger" fill="outline" onClick={salirYCancelar}>
            Salir
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
