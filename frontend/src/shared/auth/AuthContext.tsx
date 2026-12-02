import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { registerUnauthorizedHandler } from '../api/http-client';
import { Rol, UsuarioSesion } from '../api/types';

const STORAGE_KEY = 'citas_hospital_sesion';

interface AuthContextValue {
  sesion: UsuarioSesion | null;
  iniciarSesion: (sesion: UsuarioSesion) => void;
  cerrarSesion: () => void;
  tieneRol: (...roles: Rol[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function leerSesionGuardada(): UsuarioSesion | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UsuarioSesion;
  } catch {
    return null;
  }
}

export function rutaInicialPorRol(rol: Rol): string {
  switch (rol) {
    case 'PACIENTE':
      return '/reservar';
    case 'ADMISION':
      return '/ventanilla';
    case 'MEDICO':
      return '/agenda-medica';
    case 'ADMIN':
      return '/auditoria';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<UsuarioSesion | null>(leerSesionGuardada);

  const cerrarSesion = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setSesion(null);
  };

  const iniciarSesion = (nueva: UsuarioSesion) => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nueva));
    setSesion(nueva);
  };

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      sessionStorage.removeItem(STORAGE_KEY);
      setSesion(null);
    });
  }, []);

  const tieneRol = (...roles: Rol[]): boolean => {
    if (!sesion) return false;
    return roles.includes(sesion.rol);
  };

  return (
    <AuthContext.Provider value={{ sesion, iniciarSesion, cerrarSesion, tieneRol }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}
