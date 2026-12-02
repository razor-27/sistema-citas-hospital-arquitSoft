import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';

export function RegistroPage() {
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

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
      await apiRequest<{ id: string }>('/api/v1/auth/registro', {
        method: 'POST',
        body: JSON.stringify({
          dni,
          email: email.trim() || undefined,
          password,
          rol: 'PACIENTE',
        }),
      });
      setExito(true);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo completar el registro.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
          <UserPlus className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Registro de Paciente</h2>
        <p className="mt-1 text-sm text-slate-500">Crea tu cuenta para agendar citas médicas</p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {exito && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          Cuenta creada exitosamente. Redirigiendo al inicio de sesión...
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-dni" className="mb-1 block text-sm font-medium text-slate-700">
            DNI (8 dígitos)
          </label>
          <input
            id="reg-dni"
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
          <label htmlFor="reg-email" className="mb-1 block text-sm font-medium text-slate-700">
            Correo electrónico (opcional)
          </label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="paciente@correo.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div>
          <label htmlFor="reg-pass" className="mb-1 block text-sm font-medium text-slate-700">
            Contraseña (mín. 6 caracteres)
          </label>
          <input
            id="reg-pass"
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
          className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {cargando ? 'Registrando...' : 'Crear Cuenta'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-semibold text-teal-600 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
