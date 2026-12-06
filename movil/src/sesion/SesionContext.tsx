import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Sesion, Usuario } from '../compartido/tipos';
import * as servicio from './servicio';

interface ValorSesion {
  usuario: Usuario | null;
  sesionTerminada: boolean;
  entrar: (correo: string, contrasena: string) => Promise<void>;
  salir: () => void;
}

const SesionContext = createContext<ValorSesion | null>(null);

function leerUsuario(): Usuario | null {
  try {
    const guardado = localStorage.getItem('usuario');
    return guardado ? (JSON.parse(guardado) as Usuario) : null;
  } catch {
    return null;
  }
}

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(leerUsuario);
  const [sesionTerminada, setSesionTerminada] = useState(false);

  function guardar(sesion: Sesion) {
    localStorage.setItem('token', sesion.token);
    localStorage.setItem('usuario', JSON.stringify(sesion.usuario));
    setSesionTerminada(false);
    setUsuario(sesion.usuario);
  }

  async function entrar(correo: string, contrasena: string) {
    guardar(await servicio.entrar(correo, contrasena));
  }

  function salir() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    // Avisa a quien tenga algo ligado a la sesión (por ejemplo, los recordatorios).
    window.dispatchEvent(new Event('sesion-cerrada'));
    setUsuario(null);
  }

  useEffect(() => {
    const alTerminar = () => {
      setUsuario(null);
      setSesionTerminada(true);
    };
    window.addEventListener('sesion-terminada', alTerminar);
    return () => window.removeEventListener('sesion-terminada', alTerminar);
  }, []);

  return <SesionContext value={{ usuario, sesionTerminada, entrar, salir }}>{children}</SesionContext>;
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error('useSesion() tiene que usarse dentro de <ProveedorSesion>');
  return valor;
}
