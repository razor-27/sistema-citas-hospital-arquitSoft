import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, UserCheck } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';
import { TokenResponse } from '../../shared/api/types';
import { rutaInicialPorRol, useAuth } from '../../shared/auth/AuthContext';

export function LoginPage() {
  const [dni, setDni] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{8}$/.test(dni)) {
      setError('El DNI debe tener exactamente 8 dígitos numéricos.');
      return;
    }

    setCargando(true);
    try {
      const resp = await apiRequest<TokenResponse>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ dni, password }),
      });

      iniciarSesion({
        usuarioId: resp.usuarioId,
        dni,
        rol: resp.rol,
        accessToken: resp.accessToken,
      });

      navigate(rutaInicialPorRol(resp.rol), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Iniciar Sesión</h2>
        <p className="mt-1 text-sm text-slate-500">
          Ingresa con tu DNI para acceder al portal de citas
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="dni" className="mb-1 block text-sm font-medium text-slate-700">
            DNI (8 dígitos)
          </label>
          <input
            id="dni"
            type="text"
            inputMode="numeric"
            maxLength={8}
            required
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            placeholder="12345678"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={cargando}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
        >
          <UserCheck className="h-4 w-4" />
          {cargando ? 'Verificando...' : 'Ingresar'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        ¿Eres paciente nuevo?{' '}
        <Link to="/registro" className="font-semibold text-teal-600 hover:underline">
          Regístrate aquí
        </Link>
      </p>
    </div>
  );
}
