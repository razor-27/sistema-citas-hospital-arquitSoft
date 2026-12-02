import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, rutaInicialPorRol, useAuth } from './shared/auth/AuthContext';
import { ProtectedRoute } from './shared/auth/ProtectedRoute';
import { Layout } from './shared/ui/Layout';
import { LoginPage } from './features/auth/LoginPage';
import { RegistroPage } from './features/auth/RegistroPage';
import { ReservarCitaWizard } from './features/paciente/ReservarCitaWizard';
import { MisCitasPage } from './features/paciente/MisCitasPage';
import { VentanillaPage } from './features/admision/VentanillaPage';
import { OfertasAgendaPage } from './features/admision/OfertasAgendaPage';
import { AgendaMedicaPage } from './features/medico/AgendaMedicaPage';
import { AuditoriaPage } from './features/auditoria/AuditoriaPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function HomeRedirect() {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/login" replace />;
  return <Navigate to={rutaInicialPorRol(sesion.rol)} replace />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/registro" element={<RegistroPage />} />

              <Route
                path="/reservar"
                element={
                  <ProtectedRoute rolesPermitidos={['PACIENTE', 'ADMISION', 'ADMIN']}>
                    <ReservarCitaWizard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mis-citas"
                element={
                  <ProtectedRoute rolesPermitidos={['PACIENTE']}>
                    <MisCitasPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ventanilla"
                element={
                  <ProtectedRoute rolesPermitidos={['ADMISION', 'ADMIN']}>
                    <VentanillaPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ofertas"
                element={
                  <ProtectedRoute rolesPermitidos={['ADMISION', 'ADMIN']}>
                    <OfertasAgendaPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/agenda-medica"
                element={
                  <ProtectedRoute rolesPermitidos={['MEDICO', 'ADMIN']}>
                    <AgendaMedicaPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/auditoria"
                element={
                  <ProtectedRoute rolesPermitidos={['ADMIN', 'ADMISION']}>
                    <AuditoriaPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
