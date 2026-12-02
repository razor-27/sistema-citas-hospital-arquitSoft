import { FormEvent, useState } from 'react';
import { BarChart3, Search } from 'lucide-react';
import { apiRequest, ApiError } from '../../shared/api/http-client';
import { EventoAuditoria, ReporteOcupacionItem } from '../../shared/api/types';

export function AuditoriaPage() {
  const hoy = new Date().toISOString().split('T')[0];
  const [tipoFiltro, setTipoFiltro] = useState<'dni' | 'codigoReserva' | 'citaId'>('codigoReserva');
  const [valorFiltro, setValorFiltro] = useState('');
  const [eventos, setEventos] = useState<EventoAuditoria[]>([]);
  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState(hoy);
  const [reporte, setReporte] = useState<ReporteOcupacionItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const buscarAuditoria = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const params = new URLSearchParams({ [tipoFiltro]: valorFiltro.trim() });
      const data = await apiRequest<EventoAuditoria[]>(
        `/api/v1/auditoria/citas?${params.toString()}`,
      );
      setEventos(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error consultando auditoría.');
    }
  };

  const consultarReporte = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const params = new URLSearchParams({ desde, hasta });
      const data = await apiRequest<ReporteOcupacionItem[]>(
        `/api/v1/auditoria/reportes/ocupacion?${params.toString()}`,
      );
      setReporte(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error generando reporte.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Auditoría Inmutable y Reportes</h2>
        <p className="text-sm text-slate-500">
          Trazabilidad de operaciones (Ley N.° 29733) y métricas de ocupación
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">Consultar Trazabilidad de Citas</h3>
        <form onSubmit={buscarAuditoria} className="mt-3 flex flex-wrap gap-2">
          <select
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value as 'dni' | 'codigoReserva' | 'citaId')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="codigoReserva">Código de Reserva</option>
            <option value="dni">DNI</option>
            <option value="citaId">UUID Cita</option>
          </select>
          <input
            type="text"
            required
            value={valorFiltro}
            onChange={(e) => setValorFiltro(e.target.value)}
            placeholder="Valor a buscar"
            className="min-w-56 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            <Search className="h-4 w-4" />
            Buscar
          </button>
        </form>

        {eventos.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Operación</th>
                  <th className="py-2 pr-4">Código</th>
                  <th className="py-2 pr-4">Transición</th>
                  <th className="py-2">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eventos.map((ev, idx) => (
                  <tr key={`${ev.operacion}-${idx}`}>
                    <td className="py-2 pr-4 font-semibold text-slate-800">{ev.operacion}</td>
                    <td className="py-2 pr-4 font-mono">{ev.codigoReserva ?? '—'}</td>
                    <td className="py-2 pr-4">
                      {ev.estadoAnterior ?? '—'} → {ev.estadoNuevo ?? '—'}
                    </td>
                    <td className="py-2">
                      {ev.ocurridoEn ? new Date(ev.ocurridoEn).toLocaleString('es-PE') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">Reporte de Ocupación</h3>
        <form onSubmit={consultarReporte} className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <span className="text-xs text-slate-500">a</span>
          <input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <BarChart3 className="h-4 w-4" />
            Generar Reporte
          </button>
        </form>

        {reporte.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {reporte.map((item) => (
              <div key={item.operacion} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">{item.operacion}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{item.total}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
