import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../shared/auth/AuthContext';
import { ReservarCitaWizard } from './ReservarCitaWizard';
import { VentanillaPage } from '../admision/VentanillaPage';

function renderWithProviders(ui: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>{ui}</AuthProvider>
    </QueryClientProvider>,
  );
}

describe('Flujos Críticos Frontend (409 Conflict y Fallback RENIEC/SIS)', () => {
  beforeEach(() => {
    sessionStorage.setItem(
      'citas_hospital_sesion',
      JSON.stringify({ usuarioId: 'pac-1', rol: 'PACIENTE', accessToken: 'jwt' }),
    );
    vi.restoreAllMocks();
  });

  it('ReservarCitaWizard muestra alerta amigable cuando el slot devuelve 409 Conflict', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/especialidades')) {
        return new Response(JSON.stringify([{ id: 'esp-1', nombre: 'Medicina General' }]), {
          status: 200,
        });
      }
      if (url.includes('/medicos')) {
        return new Response(
          JSON.stringify([
            { id: 'med-1', nombres: 'Ana', apellidos: 'Quispe', especialidadId: 'esp-1' },
          ]),
          { status: 200 },
        );
      }
      if (url.includes('/disponibilidad')) {
        return new Response(
          JSON.stringify([
            {
              slotId: 'slot-1',
              agendaId: 'ag-1',
              medicoId: 'med-1',
              especialidadId: 'esp-1',
              consultorioId: 'con-1',
              sedeId: 'HUAMANGA-CENTRAL',
              fechaHoraInicio: '2026-12-01T09:00:00.000Z',
              fechaHoraFin: '2026-12-01T09:20:00.000Z',
              turno: 'MANANA',
            },
          ]),
          { status: 200 },
        );
      }
      if (url.includes('/api/v1/citas')) {
        return new Response(JSON.stringify({ message: 'Cupo ocupado' }), { status: 409 });
      }
      return new Response('[]', { status: 200 });
    });

    renderWithProviders(<ReservarCitaWizard />);

    const select = await screen.findByLabelText(/Especialidad/i);
    await waitFor(() => expect(screen.getByText('Medicina General')).toBeInTheDocument());

    fireEvent.change(select, { target: { value: 'esp-1' } });
    const btnReservar = await screen.findByRole('button', { name: /Reservar Cupo/i });
    fireEvent.click(btnReservar);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/ocupado por otro usuario/i);
    });
  });

  it('VentanillaPage muestra advertencia no bloqueante cuando SIS responde PENDIENTE_VALIDACION', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          dni: '12345678',
          nombres: 'PENDIENTE',
          apellidos: 'PENDIENTE',
          validacionReniec: false,
          cobertura: 'PARTICULAR',
          estadoCobertura: 'PENDIENTE_VALIDACION',
        }),
        { status: 200 },
      ),
    );

    renderWithProviders(<VentanillaPage />);

    fireEvent.change(screen.getByPlaceholderText(/DNI \(8 dígitos\)/i), {
      target: { value: '12345678' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Validar/i }));

    await waitFor(() => {
      expect(screen.getByText(/PENDIENTE_VALIDACION/i)).toBeInTheDocument();
    });
  });
});
