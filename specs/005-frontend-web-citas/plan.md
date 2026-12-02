# Plan Técnico: Spec 005 — Frontend Web Multi-Rol y Evaluación de Alternativas

**Rama:** `005-frontend-web-citas` | **Fecha:** 2026-12-01 | **Spec:** [spec.md](spec.md)

---

## 1. Evaluación de Alternativas Tecnológicas

El backend actual es una API REST en **NestJS + TypeScript** con autenticación JWT (`Bearer`), 4 roles (`PACIENTE`, `ADMISION`, `MEDICO`, `ADMIN`) y alta interactividad en ventanilla/agenda. A continuación se comparan las alternativas disponibles:

| Criterio | **Opción A: React 19 + Vite + TypeScript** *(Recomendada)* | **Opción B: Next.js (App Router)** | **Opción C: Angular 19** | **Opción D: NestJS + Handlebars/HTMX (SSR monolítico)** |
| :--- | :--- | :--- | :--- | :--- |
| **Tipo de App** | SPA pura conectada por REST | Fullstack/SSR + SPA híbrido | SPA empresarial opinada | Server-Side Rendering acoplado al backend |
| **Alineación con Backend** | Muy alta (TypeScript compartido, cliente tipado desde OpenAPI) | Alta (TypeScript compartido) | Alta (sintaxis similar a NestJS: DI, decorators) | Media (acopla capa de presentación al proceso NestJS) |
| **Escalabilidad Stateless (Principio V)** | Excelente: archivos estáticos en CDN/Nginx, 0 carga extra al API | Buena, pero requiere servidor Node SSR adicional para escalar | Excelente: estáticos en CDN/Nginx | Baja: el backend debe renderizar HTML bajo picos de 5,000 VUs (EQ-03) |
| **Curva y Velocidad de Desarrollo** | Muy rápida, ecosistema enorme (`TanStack Query`, `shadcn/ui`) | Media (manejo de Client vs Server Components, hidratación) | Media-alta (más boilerplate: RxJS, módulos/standalone) | Rápida para CRUD simple, limitada para grillas reactivas de horarios |
| **Manejo de Caché/Concurrencia (409)** | Excelente con **TanStack Query** (revalidación automática en foco y tras mutaciones) | Buena (pero mezcla caché de Next `fetch` con caché cliente) | Buena con `HttpClient` + Signals/RxJS | Limitada (recargas parciales de HTML) |
| **SEO Público** | No requerido tras login (salvo landing mínima) | Excelente (si se quiere portal público indexable) | Básico | Bueno |

### Decisión Arquitectónica (ADR-014 Propuesto)
Se recomienda la **Opción A: React + Vite + TypeScript + TanStack Query + Tailwind CSS + shadcn/ui** ubicada en `frontend/` (o `apps/web/`), sirviendo archivos estáticos independientes del servidor NestJS:
1. Mantiene el backend NestJS 100% enfocado en API REST *stateless* (protegiendo los umbrales de rendimiento **EQ-02** y **EQ-03**).
2. Permite compartir contratos/tipos TypeScript con el backend o generarlos automáticamente desde `/api/docs-json` (`openapi-typescript`).
3. **TanStack Query** resuelve de forma nativa la invalidación de disponibilidad horaria tras reservas o errores `409 Conflict`.

*(Nota: Si en el futuro se requiere un portal informativo público con alto SEO antes del login, migrar a **Next.js** es directo porque los componentes React y hooks de TanStack Query se reutilizan casi sin cambios).*

---

## 2. Constitution Check

| Principio | Alineación del Frontend | Estado |
| :--- | :--- | :--- |
| **I – Fronteras Claras** | Frontend en carpeta separada `frontend/`; única comunicación vía `/api/v1/*` | ✅ |
| **V – Stateless y Caché** | Build estático (Nginx/CDN); sesión JWT en memoria/sessionStorage; revalidación reactiva en cliente | ✅ |
| **VI – Seguridad (EQ-05)** | Guards de ruta por `rol`, sanitización XSS por defecto en React, redirección en `401`, bloqueo visual `403`, sin secretos en cliente | ✅ |
| **VII – Contratos OpenAPI** | Cliente HTTP generado/tipado contra Swagger (`/api/docs`) | ✅ |
| **VIII – Testing y CI** | Vitest + React Testing Library + Playwright (E2E) integrados en `.github/workflows/ci.yml` | ✅ |

---

## 3. Estructura Propuesta (`frontend/`)

```text
frontend/
├── package.json
├── vite.config.ts               # Proxy /api -> http://localhost:3000 en dev
├── tsconfig.json
├── index.html
└── src/
    ├── main.tsx
    ├── App.tsx                  # QueryClientProvider + AuthProvider + Router
    ├── shared/
    │   ├── api/
    │   │   ├── http-client.ts   # Fetch/Axios + interceptor Bearer + mapeo 401/403/409/422
    │   │   └── types.ts         # Tipos alineados a DTOs del backend
    │   ├── auth/
    │   │   ├── AuthContext.tsx  # Estado usuario, login, logout
    │   │   └── ProtectedRoute.tsx # Valida autenticación y roles permitidos
    │   └── ui/                  # Componentes base (Layout, Alertas, Tablas, Modales)
    └── features/
        ├── auth/                # LoginPage, RegistroPage
        ├── paciente/            # ReservarCitaWizard, MisCitasPage
        ├── admision/            # VentanillaPage (DNI + Sobrecupo + CheckIn), OfertasAgendaPage
        ├── medico/              # AgendaMedicaPage
        └── auditoria/           # AuditoriaLogsPage, ReporteOcupacionPage
```

---

## 4. Cambios Requeridos en Backend

- Habilitar `app.enableCors({ origin: process.env.CORS_ORIGIN?.split(',') ?? '*' })` en `src/main.ts` y agregar `CORS_ORIGIN` opcional en `src/shared/config/env.validation.ts` / `.env.example`.
- Asegurar que el endpoint `/api/docs-json` de Swagger esté disponible para generar/validar tipos del cliente.
