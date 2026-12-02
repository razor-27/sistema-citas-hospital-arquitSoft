import { FormEvent, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';

export function OfertasAgendaPage() {
  const hoy = new Date().toISOString().split('T')[0];
  const [medicoId, setMedicoId] = useState('');
  const [especialidadId, setEspecialidadId] = useState('');
  const [consultorioId, setConsultorioId] = useState('');
  const [fecha, setFecha] = useState(hoy);
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('12:00');
  const [duracionMin, setDuracionMin] = useState(20);
  const [agendaIdPublicar, setAgendaIdPublicar] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const crearOferta = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest<{ agendaId: string; totalSlots: number }>(
        '/api/v1/agenda/ofertas',
        {
          method: 'POST',
          body: JSON.stringify({
            medicoId: medicoId.trim(),
            especialidadId: especialidadId.trim(),
            consultorioId: consultorioId.trim(),
            fecha,
            horaInicio,
            horaFin,
            duracionMin: Number(duracionMin),
            fechaApertura: new Date().toISOString(),
          }),
        },
      );
      setAgendaIdPublicar(res.agendaId);
      setFeedback(`Oferta creada (${res.agendaId}) con ${res.totalSlots} cupos.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo crear la oferta.');
    }
  };

  const publicarAgenda = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      await apiRequest(`/api/v1/agenda/ofertas/${encodeURIComponent(agendaIdPublicar)}/publicar`, {
        method: 'PATCH',
      });
      setFeedback(`Agenda ${agendaIdPublicar} publicada y disponible para reservas.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo publicar la agenda.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Ofertas Médicas y Agenda</h2>
        <p className="text-sm text-slate-500">Programación y publicación de turnos médicos</p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {feedback}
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

      <form
        onSubmit={crearOferta}
        className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-3"
      >
        <input
          type="text"
          required
          value={medicoId}
          onChange={(e) => setMedicoId(e.target.value)}
          placeholder="UUID Médico"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          required
          value={especialidadId}
          onChange={(e) => setEspecialidadId(e.target.value)}
          placeholder="UUID Especialidad"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          required
          value={consultorioId}
          onChange={(e) => setConsultorioId(e.target.value)}
          placeholder="UUID Consultorio"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="date"
          required
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="time"
            required
            value={horaInicio}
            onChange={(e) => setHoraInicio(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="time"
            required
            value={horaFin}
            onChange={(e) => setHoraFin(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <select
          value={duracionMin}
          onChange={(e) => setDuracionMin(Number(e.target.value))}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value={15}>15 minutos</option>
          <option value={20}>20 minutos</option>
          <option value={30}>30 minutos</option>
        </select>

        <button
          type="submit"
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <CalendarPlus className="h-4 w-4" />
          Crear Oferta
        </button>
      </form>

      <form
        onSubmit={publicarAgenda}
        className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <input
          type="text"
          required
          value={agendaIdPublicar}
          onChange={(e) => setAgendaIdPublicar(e.target.value)}
          placeholder="UUID de Agenda a publicar"
          className="min-w-64 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Publicar Agenda
        </button>
      </form>
    </div>
  );
}
