import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, UserX } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';
import { CitaItem } from '../../shared/api/types';
import { useAuth } from '../../shared/auth/AuthContext';

export function AgendaMedicaPage() {
  const { sesion } = useAuth();
  const queryClient = useQueryClient();
  const hoy = new Date().toISOString().split('T')[0];

  const [medicoId, setMedicoId] = useState(sesion?.usuarioId ?? '');
  const [fecha, setFecha] = useState(hoy);
  const [error, setError] = useState<string | null>(null);

  const { data: citas = [], isFetching } = useQuery({
    queryKey: ['agenda-medica', medicoId, fecha],
    enabled: Boolean(medicoId && fecha),
    queryFn: () => {
      const params = new URLSearchParams({ medicoId: medicoId.trim(), fecha });
      return apiRequest<CitaItem[]>(`/api/v1/citas/agenda-medica?${params.toString()}`);
    },
  });

  const estadoMutation = useMutation({
    mutationFn: ({ id, accion }: { id: string; accion: 'ATENDIDA' | 'NO_ASISTIO' }) =>
      apiRequest<CitaItem>(`/api/v1/citas/${id}/estado-clinico`, {
        method: 'PATCH',
        body: JSON.stringify({ accion }),
      }),
    onSuccess: () => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ['agenda-medica'] });
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Error al actualizar estado clínico.');
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Agenda Médica del Día</h2>
        <p className="text-sm text-slate-500">
          Control de atención en consultorio y registro de asistencia
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <input
          type="text"
          value={medicoId}
          onChange={(e) => setMedicoId(e.target.value)}
          placeholder="UUID Médico"
          className="min-w-64 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {isFetching ? (
        <p className="text-sm text-slate-500">Cargando agenda...</p>
      ) : citas.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No hay citas programadas para esta fecha.
        </div>
      ) : (
        <div className="space-y-2.5">
          {citas.map((cita) => (
            <div
              key={cita.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div>
                <p className="font-mono text-sm font-bold text-teal-700">{cita.codigoReserva}</p>
                <p className="text-xs text-slate-600">
                  Hora: {new Date(cita.fechaHoraInicio).toLocaleTimeString('es-PE')} · Estado:{' '}
                  <strong>{cita.estado}</strong>
                </p>
              </div>

              {(cita.estado === 'EN_SALA' || cita.estado === 'CONFIRMADA') && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={estadoMutation.isPending}
                    onClick={() => estadoMutation.mutate({ id: cita.id, accion: 'ATENDIDA' })}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Atendida
                  </button>
                  <button
                    type="button"
                    disabled={estadoMutation.isPending}
                    onClick={() => estadoMutation.mutate({ id: cita.id, accion: 'NO_ASISTIO' })}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <UserX className="h-3.5 w-3.5" />
                    No Asistió
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
