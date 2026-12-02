import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CalendarCheck, Clock, RefreshCw } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';
import { CitaItem, Especialidad, Medico, SlotDisponible } from '../../shared/api/types';
import { useAuth } from '../../shared/auth/AuthContext';

export function ReservarCitaWizard() {
  const { sesion } = useAuth();
  const queryClient = useQueryClient();

  const hoy = new Date().toISOString().split('T')[0];
  const [especialidadId, setEspecialidadId] = useState('');
  const [fecha, setFecha] = useState(hoy);
  const [turno, setTurno] = useState<'' | 'MANANA' | 'TARDE'>('');
  const [pacienteIdManual, setPacienteIdManual] = useState('');
  const [citaConfirmada, setCitaConfirmada] = useState<CitaItem | null>(null);
  const [errorReserva, setErrorReserva] = useState<string | null>(null);

  const { data: especialidades = [] } = useQuery({
    queryKey: ['especialidades'],
    queryFn: () => apiRequest<Especialidad[]>('/api/v1/medicos/especialidades'),
  });

  const { data: medicos = [] } = useQuery({
    queryKey: ['medicos', especialidadId],
    queryFn: () =>
      apiRequest<Medico[]>(
        especialidadId
          ? `/api/v1/medicos?especialidadId=${encodeURIComponent(especialidadId)}`
          : '/api/v1/medicos',
      ),
  });

  const {
    data: slots = [],
    isFetching: cargandoSlots,
    refetch: recargarSlots,
  } = useQuery({
    queryKey: ['disponibilidad', especialidadId, fecha, turno],
    enabled: Boolean(especialidadId && fecha),
    queryFn: () => {
      const params = new URLSearchParams({ especialidadId, fecha });
      if (turno) params.set('turno', turno);
      return apiRequest<SlotDisponible[]>(`/api/v1/agenda/disponibilidad?${params.toString()}`);
    },
  });

  const reservarMutation = useMutation({
    mutationFn: (slotId: string) => {
      const pacienteId =
        sesion?.rol === 'PACIENTE' ? sesion.usuarioId : pacienteIdManual.trim() || sesion?.usuarioId;
      return apiRequest<CitaItem>('/api/v1/citas', {
        method: 'POST',
        body: JSON.stringify({ slotId, pacienteId }),
      });
    },
    onSuccess: (data) => {
      setErrorReserva(null);
      setCitaConfirmada(data);
      queryClient.invalidateQueries({ queryKey: ['disponibilidad'] });
      queryClient.invalidateQueries({ queryKey: ['mis-citas'] });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        setErrorReserva(
          'El horario acaba de ser ocupado por otro usuario. Actualizamos los cupos disponibles.',
        );
        queryClient.invalidateQueries({ queryKey: ['disponibilidad'] });
      } else {
        setErrorReserva(err instanceof ApiError ? err.message : 'No se pudo completar la reserva.');
      }
    },
  });

  const nombreMedico = (medicoId: string) => {
    const m = medicos.find((item) => item.id === medicoId);
    return m ? `Dr(a). ${m.nombres} ${m.apellidos}` : `Médico ${medicoId.slice(0, 8)}`;
  };

  if (citaConfirmada) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-emerald-700">
          <CalendarCheck className="h-8 w-8" />
          <div>
            <h2 className="text-xl font-bold">¡Cita Reservada con Éxito!</h2>
            <p className="text-sm text-emerald-600">Guarda tu código para presentarte en ventanilla</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-700">
            Código de Reserva
          </p>
          <p className="mt-1 text-3xl font-extrabold tracking-widest text-emerald-900">
            {citaConfirmada.codigoReserva}
          </p>
        </div>

        <dl className="mt-4 space-y-2 text-sm text-slate-700">
          <div className="flex justify-between">
            <dt className="font-medium text-slate-500">Estado:</dt>
            <dd className="font-semibold">{citaConfirmada.estado}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="font-medium text-slate-500">Fecha y Hora:</dt>
            <dd>{new Date(citaConfirmada.fechaHoraInicio).toLocaleString('es-PE')}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => setCitaConfirmada(null)}
          className="mt-6 w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Agendar otra cita
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">1. Buscar Disponibilidad</h2>
        <p className="text-sm text-slate-500">
          Elige especialidad y fecha para ver los cupos médicos en tiempo real
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="esp" className="mb-1 block text-xs font-semibold text-slate-700">
              Especialidad
            </label>
            <select
              id="esp"
              value={especialidadId}
              onChange={(e) => setEspecialidadId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            >
              <option value="">Selecciona una especialidad</option>
              {especialidades.map((esp) => (
                <option key={esp.id} value={esp.id}>
                  {esp.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fecha" className="mb-1 block text-xs font-semibold text-slate-700">
              Fecha
            </label>
            <input
              id="fecha"
              type="date"
              value={fecha}
              min={hoy}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="turno" className="mb-1 block text-xs font-semibold text-slate-700">
              Turno (opcional)
            </label>
            <select
              id="turno"
              value={turno}
              onChange={(e) => setTurno(e.target.value as '' | 'MANANA' | 'TARDE')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            >
              <option value="">Todos</option>
              <option value="MANANA">Mañana</option>
              <option value="TARDE">Tarde</option>
            </select>
          </div>
        </div>

        {sesion && sesion.rol !== 'PACIENTE' && (
          <div className="mt-4">
            <label htmlFor="pac-id" className="mb-1 block text-xs font-semibold text-slate-700">
              ID del Paciente (UUID — requerido para reservas desde Admisión)
            </label>
            <input
              id="pac-id"
              type="text"
              value={pacienteIdManual}
              onChange={(e) => setPacienteIdManual(e.target.value)}
              placeholder="UUID del paciente"
              className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {errorReserva && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>{errorReserva}</span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">2. Horarios Disponibles</h2>
          {especialidadId && (
            <button
              type="button"
              onClick={() => recargarSlots()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${cargandoSlots ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          )}
        </div>

        {!especialidadId ? (
          <p className="mt-4 text-sm text-slate-500">
            Selecciona una especialidad para consultar los cupos disponibles.
          </p>
        ) : slots.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            {cargandoSlots
              ? 'Consultando disponibilidad...'
              : 'No hay cupos disponibles para los filtros seleccionados.'}
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((slot) => {
              const hora = new Date(slot.fechaHoraInicio).toLocaleTimeString('es-PE', {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div
                  key={slot.slotId}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-teal-400"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-base font-bold text-slate-900">
                        <Clock className="h-4 w-4 text-teal-600" />
                        {hora}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {slot.turno}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-700">
                      {nombreMedico(slot.medicoId)}
                    </p>
                    <p className="text-xs text-slate-500">Sede: {slot.sedeId}</p>
                  </div>

                  <button
                    type="button"
                    disabled={reservarMutation.isPending}
                    onClick={() => reservarMutation.mutate(slot.slotId)}
                    className="mt-4 w-full rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                  >
                    {reservarMutation.isPending ? 'Reservando...' : 'Reservar Cupo'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
