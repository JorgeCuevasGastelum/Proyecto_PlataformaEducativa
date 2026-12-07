import { IonApp, IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { calendarOutline, megaphoneOutline, todayOutline, walletOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';
import { Navigate, Route } from 'react-router-dom';
import Ajustes from './paginas/Ajustes';
import Avisos from './paginas/Avisos';
import Entrar from './paginas/Entrar';
import Horario from './paginas/Horario';
import Hoy from './paginas/Hoy';
import Pagos from './paginas/Pagos';
import GestorRecordatorios from './recordatorios/GestorRecordatorios';
import { useSesion } from './sesion/SesionContext';

// Sin sesión no se ve nada más que Entrar. Esto es comodidad: quien protege
// los datos es el servicio, que pide el token y el rol alumno en cada endpoint.
function ConSesion({ children }: { children: ReactNode }) {
  const { usuario } = useSesion();
  return usuario ? children : <Navigate to="/entrar" replace />;
}

function Pestanas() {
  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="hoy" element={<Hoy />} />
        <Route path="horario" element={<Horario />} />
        <Route path="avisos" element={<Avisos />} />
        <Route path="pagos" element={<Pagos />} />
        <Route index element={<Navigate to="/tabs/hoy" replace />} />
      </IonRouterOutlet>

      <IonTabBar slot="bottom">
        <IonTabButton tab="hoy" href="/tabs/hoy">
          <IonIcon aria-hidden="true" icon={todayOutline} />
          <IonLabel>Hoy</IonLabel>
        </IonTabButton>
        <IonTabButton tab="horario" href="/tabs/horario">
          <IonIcon aria-hidden="true" icon={calendarOutline} />
          <IonLabel>Horario</IonLabel>
        </IonTabButton>
        <IonTabButton tab="avisos" href="/tabs/avisos">
          <IonIcon aria-hidden="true" icon={megaphoneOutline} />
          <IonLabel>Avisos</IonLabel>
        </IonTabButton>
        <IonTabButton tab="pagos" href="/tabs/pagos">
          <IonIcon aria-hidden="true" icon={walletOutline} />
          <IonLabel>Pagos</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
}

export default function App() {
  return (
    <IonApp>
      <GestorRecordatorios />
      <IonReactRouter>
        <IonRouterOutlet>
          <Route path="/entrar" element={<Entrar />} />
          <Route
            path="/tabs/*"
            element={
              <ConSesion>
                <Pestanas />
              </ConSesion>
            }
          />
          <Route
            path="/ajustes"
            element={
              <ConSesion>
                <Ajustes />
              </ConSesion>
            }
          />
          <Route path="*" element={<Navigate to="/tabs/hoy" replace />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
}
