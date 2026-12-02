import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarX, RefreshCw } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';
import { CitaItem } from '../../shared/api/types';

export function MisCitasPage() {
  const queryClient = useQueryClient();
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: citas = [], isLoading } = useQuery({
    queryKey: ['mis-citas'],
    queryFn: () => apiRequest<CitaItem[]>('/api/v1/citas/mias'),
  });

  const cancelarMutation = useMutation({
    mutationFn: ({ id, motivo }: { id: string; motivo: string }) =>
      apiRequest<CitaItem>(`/api/v1/citas/${id}/cancelar`, {
        method: 'PATCH',
        body: JSON.stringify({ motivo }),
      }),
    onSuccess: (actualizada) => {
      setError(null);
      setMensaje(`Cita ${actualizada.codigoReserva} cancelada correctamente.`);
      queryClient.invalidateQueries({ queryKey: ['mis-citas'] });
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'No se pudo cancelar la cita.');
    },
  });

  const handleCancelar = (id: string) => {
    const motivo = window.prompt('Ingresa el motivo de cancelación (mínimo 3 caracteres):');
    if (!motivo || motivo.trim().length < 3) return;
    cancelarMutation.mutate({ id, motivo: motivo.trim() });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Mis Citas</h2>
          <p className="text-sm text-slate-500">Historial y gestión de tus reservas médicas</p>
        </div>
        <button
          type="button"
          onClick={() => queryClient.invalidateQueries({ queryKey: ['mis-citas'] })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Actualizar
        </button>
      </div>

      {mensaje && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {mensaje}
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

      {isLoading ? (
        <p className="text-sm text-slate-500">Cargando citas...</p>
      ) : citas.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Aún no tienes citas registradas.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {citas.map((cita) => (
            <div
              key={cita.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-teal-700">
                    {cita.codigoReserva}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {cita.estado}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-700">
                  Fecha: {new Date(cita.fechaHoraInicio).toLocaleString('es-PE')}
                </p>
                {cita.esSobrecupo && (
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Sobrecupo: {cita.motivoSobrecupo}
                  </p>
                )}
              </div>

              {(cita.estado === 'RESERVADA' || cita.estado === 'CONFIRMADA') && (
                <button
                  type="button"
                  disabled={cancelarMutation.isPending}
                  onClick={() => handleCancelar(cita.id)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <CalendarX className="h-3.5 w-3.5" />
                  Cancelar Cita
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
