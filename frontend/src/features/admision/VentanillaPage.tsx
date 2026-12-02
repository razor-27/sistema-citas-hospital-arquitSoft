import { FormEvent, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, UserCheck } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';
import { CitaItem, ValidacionIdentidadResultado } from '../../shared/api/types';

export function VentanillaPage() {
  const [dni, setDni] = useState('');
  const [validacion, setValidacion] = useState<ValidacionIdentidadResultado | null>(null);
  const [citaIdCheckIn, setCitaIdCheckIn] = useState('');
  const [sobrecupoSlotId, setSobrecupoSlotId] = useState('');
  const [sobrecupoPacienteId, setSobrecupoPacienteId] = useState('');
  const [motivoSobrecupo, setMotivoSobrecupo] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validarDni = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest<ValidacionIdentidadResultado>(
        `/api/v1/pacientes/validar-identidad/${encodeURIComponent(dni)}`,
        { method: 'POST' },
      );
      setValidacion(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error al validar identidad.');
    }
  };

  const realizarCheckIn = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const cita = await apiRequest<CitaItem>(
        `/api/v1/citas/${encodeURIComponent(citaIdCheckIn.trim())}/check-in`,
        { method: 'PATCH' },
      );
      setFeedback(`Check-in registrado para ${cita.codigoReserva} (Estado: ${cita.estado}).`);
      setCitaIdCheckIn('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo completar el check-in.');
    }
  };

  const registrarSobrecupo = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const cita = await apiRequest<CitaItem>('/api/v1/ventanilla/citas/sobrecupo', {
        method: 'POST',
        body: JSON.stringify({
          slotId: sobrecupoSlotId.trim(),
          pacienteId: sobrecupoPacienteId.trim(),
          motivoSobrecupo: motivoSobrecupo.trim(),
        }),
      });
      setFeedback(`Sobrecupo emitido: ${cita.codigoReserva}`);
      setSobrecupoSlotId('');
      setSobrecupoPacienteId('');
      setMotivoSobrecupo('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo registrar el sobrecupo.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Ventanilla y Admisión</h2>
        <p className="text-sm text-slate-500">
          Validación RENIEC/SIS, check-in de llegada y registro de sobrecupos
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Validar DNI (RENIEC / SIS)</h3>
          <form onSubmit={validarDni} className="mt-3 flex gap-2">
            <input
              type="text"
              maxLength={8}
              pattern="\d{8}"
              required
              value={dni}
              onChange={(e) => setDni(e.target.value)}
              placeholder="DNI (8 dígitos)"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <Search className="h-4 w-4" />
              Validar
            </button>
          </form>

          {validacion && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-900">
                {validacion.nombres} {validacion.apellidos}
              </p>
              <p className="mt-1 text-slate-600">
                DNI: {validacion.dni} · Cobertura: <strong>{validacion.cobertura}</strong>
              </p>
              {validacion.estadoCobertura === 'PENDIENTE_VALIDACION' ? (
                <div className="mt-2 flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    PENDIENTE_VALIDACION: pasarela externa no disponible, puede continuar con la
                    atención.
                  </span>
                </div>
              ) : (
                <span className="mt-2 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  Estado: {validacion.estadoCobertura}
                </span>
              )}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Check-in de Llegada</h3>
          <form onSubmit={realizarCheckIn} className="mt-3 flex gap-2">
            <input
              type="text"
              required
              value={citaIdCheckIn}
              onChange={(e) => setCitaIdCheckIn(e.target.value)}
              placeholder="UUID de la cita"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <UserCheck className="h-4 w-4" />
              Check-in
            </button>
          </form>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">Registrar Sobrecupo Excepcional</h3>
        <form onSubmit={registrarSobrecupo} className="mt-3 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={sobrecupoSlotId}
            onChange={(e) => setSobrecupoSlotId(e.target.value)}
            placeholder="UUID del slot"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={sobrecupoPacienteId}
            onChange={(e) => setSobrecupoPacienteId(e.target.value)}
            placeholder="UUID del paciente"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
          <input
            type="text"
            required
            minLength={5}
            value={motivoSobrecupo}
            onChange={(e) => setMotivoSobrecupo(e.target.value)}
            placeholder="Motivo clínico/jefatura"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
          <button
            type="submit"
            className="sm:col-span-3 w-fit rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Emitir Sobrecupo
          </button>
        </form>
      </section>
    </div>
  );
}
