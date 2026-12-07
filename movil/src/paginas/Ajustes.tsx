import { useEffect, useState } from 'react';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/react';
import { Capacitor } from '@capacitor/core';
import { servidorActual } from '../compartido/api';
import { useSesion } from '../sesion/SesionContext';
import {
  cancelarRecordatorios,
  comprobarPermisoRecordatorios,
  enviarRecordatorioDePrueba,
  EVENTO_ESTADO_RECORDATORIOS,
  guardarPreferenciasRecordatorios,
  leerPreferenciasRecordatorios,
  leerUltimoEstadoRecordatorios,
  MINUTOS_ANTES_PERMITIDOS,
  publicarEstadoRecordatorios,
  publicarPreferenciasRecordatorios,
  solicitarPermisoRecordatorios,
  type PreferenciasRecordatorios,
  type ResultadoRecordatorios,
} from '../recordatorios/servicio';

type EstadoVisibleRecordatorios = Exclude<ResultadoRecordatorios, { estado: 'listo' }>;

function estadoInicial(): EstadoVisibleRecordatorios | null {
  if (!Capacitor.isNativePlatform()) {
    return {
      estado: 'no-disponible',
      mensaje: 'Esta vista previa del navegador no puede programar notificaciones locales.',
    };
  }

  switch (leerUltimoEstadoRecordatorios()) {
    case 'sin-permiso':
      return { estado: 'sin-permiso', mensaje: 'El teléfono no permite mostrar notificaciones para esta aplicación.' };
    case 'error':
      return { estado: 'error', mensaje: 'Hubo un problema al programar tus recordatorios.' };
    default:
      return null;
  }
}

export default function Ajustes() {
  const { usuario, salir } = useSesion();
  const nativa = Capacitor.isNativePlatform();
  const [preferencias, setPreferencias] = useState(leerPreferenciasRecordatorios);
  const [estado, setEstado] = useState<EstadoVisibleRecordatorios | null>(estadoInicial);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const actualizarEstado = (evento: Event) => {
      const resultado = (evento as CustomEvent<ResultadoRecordatorios>).detail;
      if (!resultado) return;
      setEstado(resultado.estado === 'listo' ? null : resultado);
      setPreferencias(leerPreferenciasRecordatorios());
    };

    window.addEventListener(EVENTO_ESTADO_RECORDATORIOS, actualizarEstado);
    return () => window.removeEventListener(EVENTO_ESTADO_RECORDATORIOS, actualizarEstado);
  }, []);

  // Al volver a Ajustes se consulta el permiso sin abrir el diálogo de Android.
  // El único lugar que solicita permiso es la acción de encender el interruptor.
  useEffect(() => {
    if (!nativa || !preferencias.activo) return;
    let vigente = true;
    void comprobarPermisoRecordatorios().then((resultado) => {
      if (!vigente || resultado.estado === 'listo') return;
      const apagadas = { ...preferencias, activo: false };
      if (guardarPreferenciasRecordatorios(apagadas)) {
        setPreferencias(apagadas);
        publicarPreferenciasRecordatorios();
      }
      setEstado(resultado);
      publicarEstadoRecordatorios(resultado);
    });
    return () => { vigente = false; };
  }, [nativa, preferencias.activo]);

  function guardarPreferencias(nuevas: PreferenciasRecordatorios) {
    if (!guardarPreferenciasRecordatorios(nuevas)) {
      const error: ResultadoRecordatorios = {
        estado: 'error',
        mensaje: 'No se pudieron guardar los ajustes de recordatorios en este dispositivo.',
      };
      setEstado(error);
      publicarEstadoRecordatorios(error);
      return false;
    }
    setPreferencias(nuevas);
    publicarPreferenciasRecordatorios();
    return true;
  }

  async function cambiarActivo(activo: boolean) {
    setOcupado(true);
    try {
      if (activo) {
        const permiso = await solicitarPermisoRecordatorios();
        if (permiso.estado !== 'listo') {
          const apagadas = { ...preferencias, activo: false };
          if (guardarPreferenciasRecordatorios(apagadas)) {
            setPreferencias(apagadas);
            publicarPreferenciasRecordatorios();
          }
          setEstado(permiso);
          publicarEstadoRecordatorios(permiso);
          return;
        }

        if (guardarPreferencias({ ...preferencias, activo: true })) {
          setEstado(null);
          publicarEstadoRecordatorios({ estado: 'listo' });
        }
        return;
      }

      if (!guardarPreferencias({ ...preferencias, activo: false })) return;
      const resultado = await cancelarRecordatorios();
      setEstado(resultado.estado === 'listo' ? null : resultado);
      publicarEstadoRecordatorios(resultado);
    } finally {
      setOcupado(false);
    }
  }

  function cambiarMinutos(valor: unknown) {
    const minutosAntes = Number(valor);
    if (!MINUTOS_ANTES_PERMITIDOS.some((opcion) => opcion === minutosAntes)) return;
    guardarPreferencias({ ...preferencias, minutosAntes: minutosAntes as PreferenciasRecordatorios['minutosAntes'] });
  }

  async function probarRecordatorio() {
    setOcupado(true);
    try {
      const resultado = await enviarRecordatorioDePrueba();
      if (resultado.estado === 'sin-permiso') {
        const apagadas = { ...preferencias, activo: false };
        if (guardarPreferenciasRecordatorios(apagadas)) {
          setPreferencias(apagadas);
          publicarPreferenciasRecordatorios();
        }
      }
      setEstado(resultado.estado === 'listo' ? null : resultado);
      publicarEstadoRecordatorios(resultado);
    } finally {
      setOcupado(false);
    }
  }

  const estadoVisible = !nativa && !estado
    ? { estado: 'no-disponible' as const, mensaje: 'Esta vista previa del navegador no puede programar notificaciones locales.' }
    : estado;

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
        <IonList inset>
          <IonListHeader>
            <IonLabel>Recordatorios de clase</IonLabel>
          </IonListHeader>
          <IonItem>
            <IonLabel>
              <h2>Recordarme mis clases</h2>
              <p>Recibe una notificación local antes de cada clase.</p>
            </IonLabel>
            <IonToggle
              slot="end"
              checked={nativa && preferencias.activo}
              disabled={!nativa || ocupado}
              onIonChange={(evento) => { void cambiarActivo(evento.detail.checked); }}
              aria-label="Recordarme mis clases"
            />
          </IonItem>
          <IonItem>
            <IonLabel>Avisarme antes de clase</IonLabel>
            <IonSelect
              value={preferencias.minutosAntes}
              interface="popover"
              aria-label="Minutos antes de la clase"
              onIonChange={(evento) => cambiarMinutos(evento.detail.value)}
            >
              {MINUTOS_ANTES_PERMITIDOS.map((minutos) => (
                <IonSelectOption key={minutos} value={minutos}>{minutos} minutos</IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>
          {nativa && (
            <IonItem lines="none">
              <IonButton
                slot="end"
                fill="outline"
                disabled={!preferencias.activo || ocupado}
                onClick={() => { void probarRecordatorio(); }}
              >
                Probar recordatorio (5 s)
              </IonButton>
            </IonItem>
          )}
        </IonList>

        {estadoVisible && (
          <IonCard color={estadoVisible.estado === 'error' ? 'warning' : 'light'}>
            <IonCardHeader>
              <IonCardTitle>
                {estadoVisible.estado === 'sin-permiso'
                  ? 'Notificaciones desactivadas'
                  : estadoVisible.estado === 'no-disponible'
                    ? 'Recordatorios no disponibles aquí'
                    : 'No se pudieron actualizar los recordatorios'}
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <p>{estadoVisible.mensaje}</p>
              {estadoVisible.estado === 'sin-permiso' && (
                <p>Para habilitarlos, abre Ajustes del teléfono, busca esta app y permite sus notificaciones. Después vuelve aquí y enciende el interruptor.</p>
              )}
              <p><strong>Plan B:</strong> abre Mi día para consultar la siguiente clase de tu horario.</p>
              <IonButton routerLink="/tabs/hoy" fill="outline">Ir a Mi día</IonButton>
            </IonCardContent>
          </IonCard>
        )}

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
