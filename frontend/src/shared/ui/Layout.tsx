import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  CalendarDays,
  ClipboardCheck,
  FileSearch,
  Hospital,
  LogOut,
  Stethoscope,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { Rol } from '../api/types';

interface NavItem {
  to: string;
  label: string;
  roles: Rol[];
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/reservar',
    label: 'Reservar Cita',
    roles: ['PACIENTE', 'ADMISION', 'ADMIN'],
    icon: <CalendarPlus className="h-4 w-4" />,
  },
  {
    to: '/mis-citas',
    label: 'Mis Citas',
    roles: ['PACIENTE'],
    icon: <CalendarDays className="h-4 w-4" />,
  },
  {
    to: '/ventanilla',
    label: 'Ventanilla / Admisión',
    roles: ['ADMISION', 'ADMIN'],
    icon: <ClipboardCheck className="h-4 w-4" />,
  },
  {
    to: '/ofertas',
    label: 'Ofertas y Agenda',
    roles: ['ADMISION', 'ADMIN'],
    icon: <SlidersHorizontal className="h-4 w-4" />,
  },
  {
    to: '/agenda-medica',
    label: 'Agenda Médica',
    roles: ['MEDICO', 'ADMIN'],
    icon: <Stethoscope className="h-4 w-4" />,
  },
  {
    to: '/auditoria',
    label: 'Auditoría y Reportes',
    roles: ['ADMIN', 'ADMISION'],
    icon: <FileSearch className="h-4 w-4" />,
  },
];

export function Layout() {
  const { sesion, cerrarSesion } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  const enlacesVisibles = sesion
    ? NAV_ITEMS.filter((item) => item.roles.includes(sesion.rol))
    : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Hospital className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 sm:text-base">
                Hospital de Huamanga
              </h1>
              <p className="text-xs text-slate-500">Sistema de Citas Médicas</p>
            </div>
          </div>

          {sesion && (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 border border-teal-200">
                Rol: {sesion.rol}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </div>
          )}
        </div>

        {enlacesVisibles.length > 0 && (
          <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 sm:px-6">
            {enlacesVisibles.map((item) => {
              const activo = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    activo
                      ? 'bg-teal-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
