// Igual que portal/src/sesion/servicio.ts, pero la app es solo para alumnos:
// si la cuenta es de maestro o administrador, no se guarda la sesión.
import { pedir } from '../compartido/api';
import type { RespuestaDeLogin, Sesion, SesionDelServicio } from '../compartido/tipos';

export class NoEsAlumnoError extends Error {
  constructor() {
    super('Esta app es para alumnos. Maestros y administradores usan el portal o el panel en la computadora.');
  }
}

export async function entrar(correo: string, contrasena: string): Promise<Sesion> {
  const login = await pedir<RespuestaDeLogin>('post', '/auth/login', {
    correoInstitucional: correo,
    contrasena,
  });

  localStorage.setItem('token', login.access_token);
  try {
    const yo = await pedir<SesionDelServicio>('get', '/auth/yo');
    if (yo.rol !== 'alumno') throw new NoEsAlumnoError();
    return { token: login.access_token, usuario: { correo, rol: yo.rol, personaId: yo.personaId } };
  } catch (e) {
    localStorage.removeItem('token');
    throw e;
  }
}
