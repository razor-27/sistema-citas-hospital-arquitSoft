import { Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Rol } from '../api/types';
import { useAuth } from './AuthContext';

interface ProtectedRouteProps {
  rolesPermitidos?: Rol[];
  children: React.ReactNode;
}

export function ProtectedRoute({ rolesPermitidos, children }: ProtectedRouteProps) {
  const { sesion } = useAuth();

  if (!sesion) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && rolesPermitidos.length > 0 && !rolesPermitidos.includes(sesion.rol)) {
    return (
      <div className="mx-auto mt-12 max-w-lg rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-red-600" />
        <h2 className="text-lg font-semibold text-red-900">Acceso Denegado (403)</h2>
        <p className="mt-1 text-sm text-red-700">
          Tu rol actual ({sesion.rol}) no tiene permisos para acceder a esta sección.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
