// Copia de portal/src/compartido/servicios/api.ts. Lo único nuevo es que la dirección
// del servicio se puede cambiar desde la app (en el teléfono no hay "localhost").
import axios from 'axios';

const SERVIDOR_GUARDADO = 'servidor';

export const SERVIDOR_POR_DEFECTO: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export function servidorActual(): string {
  return localStorage.getItem(SERVIDOR_GUARDADO) ?? SERVIDOR_POR_DEFECTO;
}

export const api = axios.create({
  baseURL: servidorActual(),
  timeout: 8000,
});

// Recibe lo que escribió el alumno; regresa la dirección ya limpia, o null si no sirve.
export function cambiarServidor(texto: string): string | null {
  let url = texto.trim().replace(/\/+$/, '');
  if (url === '') return null;
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`;
  try {
    new URL(url);
  } catch {
    return null;
  }
  localStorage.setItem(SERVIDOR_GUARDADO, url);
  api.defaults.baseURL = url;
  return url;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export interface Sobre<T> {
  data: T;
}

type Metodo = 'get' | 'post' | 'put' | 'patch' | 'delete';

export async function pedir<T>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<T> {
  const respuesta = await api.request<Sobre<T>>({ method: metodo, url: ruta, data: cuerpo });
  return respuesta.data.data;
}

export function mensajeDeError(e: unknown, generico: string): string {
  if (!axios.isAxiosError(e)) return generico;

  if (!e.response) {
    return 'No pudimos comunicarnos con el servicio. Revisa tu conexión y la dirección del servidor.';
  }

  const estado = e.response.status;
  const detalle = e.response.data?.error;
  const esDeDominio = typeof detalle?.tipo === 'string' && detalle.tipo.endsWith('Error');
  const hayTexto = typeof detalle?.mensaje === 'string';

  if (estado === 401) {
    if (e.config?.url === '/auth/login' && hayTexto) return detalle.mensaje;
    return 'Tu sesión terminó. Vuelve a entrar.';
  }
  if (estado === 400) return 'El servicio no aceptó los datos enviados. Revisa lo que escribiste.';
  if ((estado === 403 || estado === 404 || estado === 409) && esDeDominio && hayTexto) {
    return detalle.mensaje;
  }
  if (estado === 403) return 'Tu cuenta no tiene permiso para hacer esto.';
  if (estado === 404) return 'No encontramos lo que buscabas.';
  return generico;
}

// Si el servicio responde 401 con una sesión guardada, el token venció: se borra
// y SesionContext manda al alumno a Entrar.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const rutaDeLogin = error.config?.url === '/auth/login';
    if (axios.isAxiosError(error) && error.response?.status === 401 && !rutaDeLogin && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.dispatchEvent(new Event('sesion-terminada'));
    }

    return Promise.reject(error);
  }
);
