.
├── coverage
│   ├── coverage-summary.json
│   ├── eq02-summary.json
│   ├── lcov.info
│   ├── lcov-report
│   │   ├── base.css
│   │   ├── block-navigation.js
│   │   ├── config
│   │   ├── errores
│   │   ├── favicon.png
│   │   ├── index.html
│   │   ├── infraestructura
│   │   ├── modulos
│   │   ├── prettify.css
│   │   ├── prettify.js
│   │   ├── shared
│   │   ├── sort-arrow-sprite.png
│   │   └── sorter.js
│   └── newman-report.json
├── docker-compose.yml
├── docs
│   ├── 01-analisis-de-sistema
│   │   ├── 01-actores.md
│   │   ├── 02-historias-del-usuario.md
│   │   ├── 03-requisitos-funcionales.md
│   │   ├── 04-atributos-de-calidad.md
│   │   ├── 05-restricciones.md
│   │   ├── 06-driver-arquitectonicos.md
│   │   ├── 07-decisiones-arquitectonicas.md
│   │   └── 08-escenarios-atributos-calidad.md
│   ├── 02-arquitectura-software
│   │   ├── arquitectura-inicial.md
│   │   ├── componentes-arquitectonicos.md
│   │   ├── enfoque-arquitectonico.md
│   │   └── estilo-arquitectonico.md
│   ├── 03-diseño-de-software
│   │   └── diseño-interno
│   └── 04-modelo-c4
│       ├── Nivel1-DiagramadeContextodelSistema.md
│       ├── Nivel2-DiagramadeContenedores.md
│       ├── Nivel3-Diagrama-de-Componentes.md
│       └── Nivel4-DiagramadeCodigo.md
├── .env
├── .env.example
├── eslint.config.mjs
├── estructura.txt
├── frontend
│   ├── eslint.config.mjs
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── src
│   │   ├── App.tsx
│   │   ├── features
│   │   ├── index.css
│   │   ├── main.tsx
│   │   ├── shared
│   │   └── test
│   ├── tsconfig.json
│   ├── tsconfig.tsbuildinfo
│   └── vite.config.ts
├── .github
│   └── workflows
│       └── ci.yml
├── .gitignore
├── img
│   ├── arquitectura-monolitica-capas.png
│   ├── clean-architecture-citas.png
│   ├── componentes-arquitectonicos.png
│   ├── fuentes-drawio
│   │   ├── arquitectura-monolitica-capas.drawio
│   │   ├── clean-architecture-citas.drawio
│   │   ├── componentes-arquitectonicos.drawio
│   │   ├── nivel1-contexto.drawio
│   │   ├── nivel2-contenedores.drawio
│   │   ├── nivel3-componentes.drawio
│   │   ├── nivel4-clases.drawio
│   │   ├── nivel4-secuencia.drawio
│   │   ├── paquetes-modulo-citas.drawio
│   │   ├── patron-adapter.drawio
│   │   └── principio-dip.drawio
│   ├── fuentes-svg
│   │   ├── arquitectura-monolitica-capas.svg
│   │   ├── clean-architecture-citas.svg
│   │   ├── componentes-arquitectonicos.svg
│   │   ├── nivel1-contexto.svg
│   │   ├── nivel2-contenedores.svg
│   │   ├── nivel3-componentes.svg
│   │   ├── nivel4-clases.svg
│   │   ├── nivel4-secuencia.svg
│   │   ├── paquetes-modulo-citas.svg
│   │   ├── patron-adapter.svg
│   │   └── principio-dip.svg
│   ├── nivel1-contexto.png
│   ├── nivel2-contenedores.png
│   ├── nivel3-componentes.png
│   ├── nivel4-clases.png
│   ├── nivel4-secuencia.png
│   ├── paquetes-modulo-citas.png
│   ├── patron-adapter.png
│   └── principio-dip.png
├── jest.config.ts
├── migrations
│   ├── 001_medicos_y_agenda.sql
│   ├── 002_citas.sql
│   ├── 003_usuarios_y_auditoria.sql
│   └── 004_pacientes.sql
├── package.json
├── package-lock.json
├── .prettierrc
├── README.md
├── .specify
│   └── memory
│       └── constitution.md
├── specs
│   ├── 001-fundacion-arquitectura-y-ci
│   │   ├── plan.md
│   │   ├── spec.md
│   │   └── tasks.md
│   ├── 002-consulta-disponibilidad-agenda
│   │   ├── plan.md
│   │   ├── spec.md
│   │   └── tasks.md
│   ├── 003-reserva-atomica-y-gestion-citas
│   │   ├── plan.md
│   │   ├── spec.md
│   │   └── tasks.md
│   ├── 004-integraciones-seguridad-y-calidad
│   │   ├── plan.md
│   │   ├── spec.md
│   │   └── tasks.md
│   └── 005-frontend-web-citas
│       ├── plan.md
│       ├── spec.md
│       └── tasks.md
├── src
│   ├── app.module.ts
│   ├── main.ts
│   ├── modulos
│   │   ├── agenda
│   │   ├── auditoria
│   │   ├── auth
│   │   ├── citas
│   │   ├── medicos
│   │   ├── notificaciones
│   │   └── pacientes
│   └── shared
│       ├── config
│       ├── errores
│       ├── eventos
│       ├── infraestructura
│       └── shared.module.ts
├── structura.md
├── test
│   ├── k6
│   │   ├── eq02-rendimiento.js
│   │   ├── eq03-spike-5000.js
│   │   └── eq04-concurrencia.js
│   ├── postman
│   │   └── citas-hospital.collection.json
│   └── unit
│       ├── agenda
│       ├── auditoria-listener.spec.ts
│       ├── auth-guards.spec.ts
│       ├── auth.service.spec.ts
│       ├── citas
│       ├── medicos
│       ├── notificaciones-consumer.spec.ts
│       ├── pacientes-circuit-breaker.spec.ts
│       ├── shared
│       └── spec004-controllers-and-adapters.spec.ts
├── tsconfig.build.json
├── tsconfig.build.tsbuildinfo
└── tsconfig.json

55 directories, 120 files
