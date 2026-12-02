# Especificación de Funcionalidad: Frontend Web Multi-Rol del Sistema de Citas

**Rama de Funcionalidad:** `005-frontend-web-citas`  
**Creado:** 2026-12-01  
**Estado:** Borrador (Listo para Revisión de Alternativas)  
**Entrada:** Diseñar e implementar la interfaz web del Sistema de Citas Médicas del Hospital de Huamanga conectada a la API REST (`/api/v1/*`), cubriendo los portales para `PACIENTE`, `ADMISION`, `MEDICO` y `ADMIN`.

---

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Autenticación, Registro y Ruteo por Rol (Prioridad: P1)

Como **usuario del sistema** (`PACIENTE`, `ADMISION`, `MEDICO` o `ADMIN`), quiero iniciar sesión con mi DNI y contraseña (o registrarme si soy paciente nuevo) y ser dirigido automáticamente al panel correspondiente a mi rol, para acceder únicamente a las funciones autorizadas.

**Prueba Independiente:** Iniciar sesión con credenciales válidas (`POST /api/v1/auth/login`), verificar almacenamiento seguro del token JWT en sesión, redirección según `rol` y bloqueo visual/de ruta (`403`) si un `PACIENTE` intenta abrir rutas de `/admision` o `/auditoria`.

**Escenarios de Aceptación:**

1. **Dado** un usuario en `/login`, **Cuando** ingresa DNI (8 dígitos) y contraseña válidos, **Entonces** se autentica contra `POST /api/v1/auth/login` y navega a su dashboard según rol (`PACIENTE` → `/mis-citas`, `ADMISION` → `/ventanilla`, `MEDICO` → `/agenda-medica`, `ADMIN` → `/auditoria`).
2. **Dado** un token expirado o ausente (`HTTP 401`), **Cuando** el usuario realiza cualquier acción protegida, **Entonces** el cliente limpia la sesión y redirige a `/login` con un aviso claro.

---

### Historia de Usuario 2 - Portal del Paciente: Consulta de Disponibilidad y Reserva Atómica (Prioridad: P1)

Como **paciente**, quiero buscar horarios disponibles por especialidad, médico y fecha, reservar un cupo en pocos pasos y ver/cancelar/reprogramar mis citas, recibiendo retroalimentación inmediata incluso si otro usuario toma el cupo al mismo tiempo.

**Prueba Independiente:** Seleccionar especialidad (`GET /api/v1/medicos/especialidades`), consultar cupos (`GET /api/v1/agenda/disponibilidad`), reservar (`POST /api/v1/citas`) y validar visualización del código `CIT-XXXXXX`. Si el backend devuelve `409 Conflict`, recargar disponibilidad automáticamente y mostrar mensaje amigable.

**Escenarios de Aceptación:**

1. **Dado** un paciente autenticado en `/reservar`, **Cuando** elige especialidad y fecha, **Entonces** visualiza únicamente slots en estado `DISPONIBLE` con médico y consultorio.
2. **Dado** que dos pacientes eligen el mismo cupo simultáneamente, **Cuando** el segundo recibe `HTTP 409 Conflict`, **Entonces** la UI muestra *"El horario acaba de ser ocupado, seleccione otro cupo"* y refresca la grilla de horarios sin perder los datos del formulario.
3. **Dado** un paciente en `/mis-citas`, **Cuando** consulta `GET /api/v1/citas/mias`, **Entonces** puede reprogramar (`PATCH /api/v1/citas/:id/reprogramar`) o cancelar (`PATCH /api/v1/citas/:id/cancelar`) respetando las reglas de negocio (`HTTP 422` mostrado como alerta legible).

---

### Historia de Usuario 3 - Módulo de Admisión y Ventanilla (Prioridad: P1)

Como **personal de admisión**, quiero validar el DNI y cobertura SIS del paciente en tiempo real, registrar reservas o sobrecupos en ventanilla, hacer check-in de llegada y gestionar ofertas/bloqueos de agenda, para agilizar la atención presencial.

**Prueba Independiente:** Ingresar DNI en ventanilla (`POST /api/v1/pacientes/validar-identidad/:dni`), registrar sobrecupo (`POST /api/v1/ventanilla/citas/sobrecupo`), ejecutar check-in (`PATCH /api/v1/citas/:id/check-in`) y crear/publicar una oferta médica (`POST /api/v1/agenda/ofertas`, `PATCH /api/v1/agenda/ofertas/:id/publicar`).

**Escenarios de Aceptación:**

1. **Dado** que RENIEC/SIS está caído y el backend responde con *fallback* (`estadoCobertura: "PENDIENTE_VALIDACION"`), **Cuando** admisión valida el DNI, **Entonces** la UI muestra una insignia de advertencia no bloqueante y permite continuar con el agendamiento.
2. **Dado** un paciente que llega al hospital, **Cuando** admisión busca su código o cita y presiona **Check-in**, **Entonces** la cita cambia a estado `EN_SALA`.

---

### Historia de Usuario 4 - Panel Médico: Agenda Diaria y Estado Clínico (Prioridad: P2)

Como **médico**, quiero ver la lista ordenada de mis pacientes citados del día y marcar cada cita como `ATENDIDA` o `NO_ASISTIO`, para mantener actualizado el flujo del consultorio.

**Prueba Independiente:** Consultar `GET /api/v1/citas/agenda-medica` y cambiar estado mediante `PATCH /api/v1/citas/:id/estado-clinico`.

**Escenarios de Aceptación:**

1. **Dado** un médico autenticado en `/agenda-medica`, **Cuando** selecciona la fecha de hoy, **Entonces** visualiza los pacientes en espera (`EN_SALA`, `CONFIRMADA`) y puede registrar la atención o inasistencia en un clic.

---

### Historia de Usuario 5 - Panel de Administración y Auditoría (Prioridad: P2)

Como **administrador**, quiero buscar eventos en el historial inmutable de auditoría por DNI, código de reserva o ID de cita y visualizar métricas de ocupación por rango de fechas, para supervisar la operación y cumplimiento normativo.

**Prueba Independiente:** Consultar `GET /api/v1/auditoria/citas` y `GET /api/v1/auditoria/reportes/ocupacion` y renderizar tabla y gráfico resumen.

---

## Requisitos *(obligatorio)*

### Requisitos Funcionales
- **FR-F01:** Habilitar CORS configurable en el backend (`src/main.ts`) para permitir el origen del frontend en desarrollo y producción.
- **FR-F02:** Cliente HTTP centralizado con interceptor de token `Bearer` y mapeo uniforme de errores `401`, `403`, `404`, `409` y `422` (usando los mensajes de dominio del backend).
- **FR-F03:** Vistas separadas y protegidas por rol (`PACIENTE`, `ADMISION`, `MEDICO`, `ADMIN`).
- **FR-F04:** Flujo de reserva guiado en 3 pasos (Especialidad/Fecha → Médico/Horario → Confirmación con código `CIT-XXXXXX`).
- **FR-F05:** Soporte en UI para estado degradado de integraciones externas (`PENDIENTE_VALIDACION` en RENIEC/SIS).

### Requisitos No Funcionales
- **NFR-F01 (Accesibilidad y Usabilidad):** Diseño responsivo (móvil para pacientes, escritorio para ventanilla/consultorio), contraste WCAG AA y textos claros en español.
- **NFR-F02 (Rendimiento):** Invalidación inteligente de caché de consultas en cliente tras mutaciones (reserva/cancelación/check-in) para evitar mostrar cupos obsoletos.
- **NFR-F03 (Pruebas):** Pruebas unitarias/componentes y pruebas E2E de flujos críticos integradas al pipeline CI.

---

## Criterios de Éxito *(obligatorio)*

- **SC-F01:** El 100% de los endpoints expuestos en Swagger (`/api/docs`) tienen su flujo correspondiente operativo en la interfaz web.
- **SC-F02:** Ante un `409 Conflict` simulado en reserva, el usuario recibe feedback claro y la grilla se actualiza automáticamente en `< 1 s`.
- **SC-F03:** Cobertura de pruebas unitarias de lógica/componentes frontend ≥ 80% y verificación en CI (`lint`, `build`, `test`).
