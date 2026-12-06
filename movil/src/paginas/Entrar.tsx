import {
  IonButton,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonNote,
  IonPage,
  IonSpinner,
  IonText,
} from '@ionic/react';
import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { cambiarServidor, mensajeDeError, servidorActual } from '../compartido/api';
import { useSesion } from '../sesion/SesionContext';
import { NoEsAlumnoError } from '../sesion/servicio';

export default function Entrar() {
  const { usuario, entrar, sesionTerminada } = useSesion();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errorCorreo, setErrorCorreo] = useState('');
  const [errorContrasena, setErrorContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const [servidor, setServidor] = useState(servidorActual);
  const [editandoServidor, setEditandoServidor] = useState(false);
  const [servidorEscrito, setServidorEscrito] = useState('');
  const [errorServidor, setErrorServidor] = useState('');

  if (usuario) return <Navigate to="/tabs/hoy" replace />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setError(null);
    setErrorCorreo('');
    setErrorContrasena('');

    let hayErrores = false;
    if (correo.trim() === '') {
      setErrorCorreo('Escribe tu correo institucional.');
      hayErrores = true;
    } else if (!correo.includes('@')) {
      setErrorCorreo('El correo debe llevar @, por ejemplo nombre@alumnos.edu.mx.');
      hayErrores = true;
    }
    if (contrasena === '') {
      setErrorContrasena('Escribe tu contraseña.');
      hayErrores = true;
    }
    if (hayErrores) return;

    setEnviando(true);
    try {
      await entrar(correo.trim().toLowerCase(), contrasena);
    } catch (e) {
      setError(e instanceof NoEsAlumnoError ? e.message : mensajeDeError(e, 'No se pudo iniciar sesión.'));
    } finally {
      setEnviando(false);
    }
  }

  function guardarServidor() {
    const limpio = cambiarServidor(servidorEscrito);
    if (!limpio) {
      setErrorServidor('Escribe una dirección como http://192.168.1.50:3000.');
      return;
    }
    setServidor(limpio);
    setErrorServidor('');
    setEditandoServidor(false);
  }

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="entrar">
          <h1 className="entrar__titulo">Plataforma Alumno</h1>
          <p className="entrar__sub">Tus clases, avisos y pagos en el teléfono.</p>

          {sesionTerminada && (
            <p className="mensaje mensaje--info" role="status">
              Tu sesión terminó. Vuelve a entrar.
            </p>
          )}
          {error && (
            <p className="mensaje mensaje--error" role="alert">
              {error}
            </p>
          )}

          {/* Los campos de Ionic viven en su propio DOM y Enter no envía el formulario solo.
              Se espera un momento para que React ya tenga lo último que se escribió. */}
          <form
            onSubmit={enviar}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const formulario = e.currentTarget;
                setTimeout(() => formulario.requestSubmit());
              }
            }}
            noValidate
          >
            <IonInput
              className={errorCorreo ? 'ion-invalid ion-touched' : ''}
              fill="outline"
              label="Correo institucional"
              labelPlacement="floating"
              type="email"
              inputmode="email"
              autocomplete="email"
              value={correo}
              errorText={errorCorreo}
              enterkeyhint="next"
              onIonInput={(e) => {
                setCorreo(String(e.detail.value ?? ''));
                setErrorCorreo('');
              }}
            />
            <IonInput
              className={`campo-separado ${errorContrasena ? 'ion-invalid ion-touched' : ''}`}
              fill="outline"
              label="Contraseña"
              labelPlacement="floating"
              type="password"
              autocomplete="current-password"
              value={contrasena}
              errorText={errorContrasena}
              enterkeyhint="go"
              onIonInput={(e) => {
                setContrasena(String(e.detail.value ?? ''));
                setErrorContrasena('');
              }}
            >
              <IonInputPasswordToggle slot="end" />
            </IonInput>

            <IonButton className="campo-separado" expand="block" type="submit" disabled={enviando}>
              {enviando ? <IonSpinner name="dots" aria-label="Entrando" /> : 'Entrar'}
            </IonButton>
          </form>

          <div className="servidor">
            {editandoServidor ? (
              <>
                <IonInput
                  className={errorServidor ? 'ion-invalid ion-touched' : ''}
                  fill="outline"
                  label="Dirección del servicio"
                  labelPlacement="stacked"
                  inputmode="url"
                  placeholder="http://192.168.1.50:3000"
                  value={servidorEscrito}
                  errorText={errorServidor}
                  onIonInput={(e) => setServidorEscrito(String(e.detail.value ?? ''))}
                />
                <div className="servidor__botones">
                  <IonButton fill="clear" onClick={() => setEditandoServidor(false)}>
                    Cancelar
                  </IonButton>
                  <IonButton fill="solid" onClick={guardarServidor}>
                    Guardar
                  </IonButton>
                </div>
              </>
            ) : (
              <IonText color="medium">
                <IonNote>Servidor: {servidor}</IonNote>{' '}
                <IonButton
                  size="small"
                  fill="clear"
                  onClick={() => {
                    setServidorEscrito(servidor);
                    setEditandoServidor(true);
                  }}
                >
                  Cambiar servidor
                </IonButton>
              </IonText>
            )}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}
