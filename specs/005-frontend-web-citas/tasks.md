# Tareas Técnicas: Spec 005 — Frontend Web Multi-Rol

**Spec:** [spec.md](spec.md) | **Plan:** [plan.md](plan.md)  
**Estado:** Implementado (pendiente solo suite E2E con Playwright)

---

## Fase 1 — Preparación Backend y Scaffolding Frontend

- [x] Habilitar CORS configurable (`CORS_ORIGIN`) en `src/main.ts` y `src/shared/config/env.validation.ts`
- [x] Inicializar proyecto en `frontend/` con Vite + React + TypeScript
- [x] Instalar dependencias base: `react-router-dom`, `@tanstack/react-query`, `lucide-react`, `tailwindcss`
- [x] Configurar `vite.config.ts` con proxy `/api` → `http://localhost:3000`
- [x] Configurar ESLint y Vitest + `@testing-library/react` en `frontend/`

---

## Fase 2 — Capa Compartida (HTTP Client + Auth + RBAC)

- [x] Crear `frontend/src/shared/api/http-client.ts` con inyección automática de `Authorization: Bearer <token>`
- [x] Implementar interceptor de errores HTTP (`401` → logout/redirect, `403` → alerta permisos, `409` → conflicto concurrencia, `422` → regla de negocio)
- [x] Implementar `AuthContext.tsx` y `ProtectedRoute.tsx` (soporte de roles `PACIENTE`, `ADMISION`, `MEDICO`, `ADMIN`)
- [x] Crear `LoginPage` (`POST /api/v1/auth/login`) y `RegistroPage` (`POST /api/v1/auth/registro`)

---

## Fase 3 — Portal del Paciente (P1)

- [x] Crear `ReservarCitaWizard`:
  - [x] Paso 1: Selector de especialidad (`GET /api/v1/medicos/especialidades`) y fecha
  - [x] Paso 2: Grilla de médicos y horarios (`GET /api/v1/agenda/disponibilidad`)
  - [x] Paso 3: Confirmación (`POST /api/v1/citas`), código `CIT-XXXXXX` y manejo reactivo de `409 Conflict`
- [x] Crear `MisCitasPage` (`GET /api/v1/citas/mias`) con acción de cancelar (`PATCH /api/v1/citas/:id/cancelar`)

---

## Fase 4 — Módulo de Admisión / Ventanilla (P1)

- [x] Crear `VentanillaPage`:
  - [x] Buscador de paciente por DNI (`POST /api/v1/pacientes/validar-identidad/:dni`) mostrando estado RENIEC/SIS y alerta no bloqueante si `PENDIENTE_VALIDACION`
  - [x] Formulario de sobrecupo (`POST /api/v1/ventanilla/citas/sobrecupo`)
  - [x] Acción de Check-in (`PATCH /api/v1/citas/:id/check-in`)
- [x] Crear `OfertasAgendaPage` para crear ofertas (`POST /api/v1/agenda/ofertas`) y publicarlas (`PATCH /api/v1/agenda/ofertas/:id/publicar`)

---

## Fase 5 — Módulos Médico y Administración/Auditoría (P2)

- [x] Crear `AgendaMedicaPage` (`GET /api/v1/citas/agenda-medica`) con cambio de estado clínico (`ATENDIDA` / `NO_ASISTIO` vía `PATCH /api/v1/citas/:id/estado-clinico`)
- [x] Crear `AuditoriaPage` (`GET /api/v1/auditoria/citas` y `GET /api/v1/auditoria/reportes/ocupacion`)

---

## Fase 6 — Pruebas y CI/CD

- [x] Pruebas unitarias con Vitest para `http-client`, `ProtectedRoute`, `ReservarCitaWizard` (escenario `409`) y `VentanillaPage` (`PENDIENTE_VALIDACION`)
- [ ] Configurar pruebas E2E con Playwright para el flujo login → disponibilidad → reserva → check-in (opcional / siguiente iteración)
- [x] Agregar job `frontend-quality` en `.github/workflows/ci.yml` (`lint`, `build`, `test`)
