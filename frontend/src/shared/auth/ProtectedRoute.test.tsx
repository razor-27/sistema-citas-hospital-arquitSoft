import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { ProtectedRoute } from './ProtectedRoute';

describe('ProtectedRoute (RBAC Frontend)', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('redirige a /login si no hay sesión activa', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/ventanilla']}>
          <Routes>
            <Route path="/login" element={<div>Pantalla Login</div>} />
            <Route
              path="/ventanilla"
              element={
                <ProtectedRoute rolesPermitidos={['ADMISION']}>
                  <div>Panel Ventanilla</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByText('Pantalla Login')).toBeInTheDocument();
  });

  it('muestra Acceso Denegado (403) si el rol no tiene permiso', () => {
    sessionStorage.setItem(
      'citas_hospital_sesion',
      JSON.stringify({ usuarioId: 'u-1', rol: 'PACIENTE', accessToken: 'jwt' }),
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auditoria']}>
          <Routes>
            <Route
              path="/auditoria"
              element={
                <ProtectedRoute rolesPermitidos={['ADMIN']}>
                  <div>Auditoría</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByText(/Acceso Denegado \(403\)/i)).toBeInTheDocument();
  });

  it('renderiza el contenido cuando el rol coincide', () => {
    sessionStorage.setItem(
      'citas_hospital_sesion',
      JSON.stringify({ usuarioId: 'u-2', rol: 'ADMIN', accessToken: 'jwt' }),
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auditoria']}>
          <Routes>
            <Route
              path="/auditoria"
              element={
                <ProtectedRoute rolesPermitidos={['ADMIN']}>
                  <div>Contenido Auditoría</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.getByText('Contenido Auditoría')).toBeInTheDocument();
  });
});
