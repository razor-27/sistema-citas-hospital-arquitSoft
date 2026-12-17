import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import argon2 from 'argon2';
import pg from 'pg';

const { Pool } = pg;

function loadEnvIfNeeded() {
  if (process.env.DATABASE_URL) return;
  const envPath = resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvIfNeeded();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Error: DATABASE_URL no está definido en el entorno ni en .env');
  process.exit(1);
}

const isProd = process.env.NODE_ENV === 'production' || databaseUrl.includes('supabase');
const pool = new Pool({
  connectionString: databaseUrl,
  ssl: isProd ? { rejectUnauthorized: false } : undefined,
});

const IDS = {
  admin: '00000000-0000-4000-8000-000000000001',
  admision: '00000000-0000-4000-8000-000000000002',
  medico: '00000000-0000-4000-8000-000000000003',
  paciente: '00000000-0000-4000-8000-000000000004',
  espMedGen: '10000000-0000-4000-8000-000000000001',
  espPediatria: '10000000-0000-4000-8000-000000000002',
  espCardio: '10000000-0000-4000-8000-000000000003',
  cons101: '20000000-0000-4000-8000-000000000001',
  cons201: '20000000-0000-4000-8000-000000000002',
  medicoPediatra: '30000000-0000-4000-8000-000000000002',
};

async function main() {
  const passwordPlano = process.env.SEED_PASSWORD;
  if (!passwordPlano || passwordPlano.length < 6) {
    console.error('Error: define SEED_PASSWORD (mín. 6 caracteres), ej: SEED_PASSWORD="TuPassword123" npm run seed');
    process.exit(1);
  }
  const passwordHash = await argon2.hash(passwordPlano);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Usuarios (4 actores)
    const usuarios = [
      { id: IDS.admin, dni: '10000001', email: 'admin@hospitalhuamanga.gob.pe', rol: 'ADMIN' },
      { id: IDS.admision, dni: '10000002', email: 'admision@hospitalhuamanga.gob.pe', rol: 'ADMISION' },
      { id: IDS.medico, dni: '10000003', email: 'medico@hospitalhuamanga.gob.pe', rol: 'MEDICO' },
      { id: IDS.paciente, dni: '10000004', email: 'paciente@correo.com', rol: 'PACIENTE' },
    ];

    for (const u of usuarios) {
      await client.query(
        `INSERT INTO usuarios (id, dni, email, password_hash, rol, activo)
         VALUES ($1, $2, $3, $4, $5, TRUE)
         ON CONFLICT (dni) DO NOTHING`,
        [u.id, u.dni, u.email, passwordHash, u.rol],
      );
    }

    // 2. Paciente vinculado al usuario paciente
    await client.query(
      `INSERT INTO pacientes (id, usuario_id, dni, nombres, apellidos, cobertura, validacion_reniec, activo)
       VALUES ($1, $2, '10000004', 'Juan Carlos', 'Quispe Mamani', 'SIS', TRUE, TRUE)
       ON CONFLICT (dni) DO NOTHING`,
      [IDS.paciente, IDS.paciente],
    );

    // 3. Especialidades
    const especialidades = [
      { id: IDS.espMedGen, codigo: 'MED-GEN', nombre: 'Medicina General' },
      { id: IDS.espPediatria, codigo: 'PED', nombre: 'Pediatría' },
      { id: IDS.espCardio, codigo: 'CARD', nombre: 'Cardiología' },
    ];
    for (const e of especialidades) {
      await client.query(
        `INSERT INTO especialidades (id, codigo, nombre, max_sobrecupos_dia, activo)
         VALUES ($1, $2, $3, 2, TRUE)
         ON CONFLICT (codigo) DO NOTHING`,
        [e.id, e.codigo, e.nombre],
      );
    }

    // 4. Consultorios
    await client.query(
      `INSERT INTO consultorios (id, codigo, nombre, piso, sede_id, activo)
       VALUES
         ($1, 'CONS-101', 'Consultorio 101', 'Piso 1', 'HUAMANGA-CENTRAL', TRUE),
         ($2, 'CONS-201', 'Consultorio 201', 'Piso 2', 'HUAMANGA-CENTRAL', TRUE)
       ON CONFLICT (codigo) DO NOTHING`,
      [IDS.cons101, IDS.cons201],
    );

    // 5. Médicos (el médico 1 comparte UUID con el usuario MEDICO para ver su propia agenda)
    await client.query(
      `INSERT INTO medicos (id, cmp, nombres, apellidos, especialidad_id, activo)
       VALUES
         ($1, 'CMP-045120', 'Carlos', 'Mendoza Rojas', $3, TRUE),
         ($2, 'CMP-051890', 'Ana', 'Huamán Flores', $4, TRUE)
       ON CONFLICT (cmp) DO NOTHING`,
      [IDS.medico, IDS.medicoPediatra, IDS.espMedGen, IDS.espPediatria],
    );

    // 6. Agendas publicadas y slots disponibles para hoy y mañana
    for (const offsetDias of [0, 1]) {
      const fechaObj = new Date();
      fechaObj.setUTCDate(fechaObj.getUTCDate() + offsetDias);
      const fechaStr = fechaObj.toISOString().split('T')[0];

      const agendas = [
        {
          medicoId: IDS.medico,
          especialidadId: IDS.espMedGen,
          consultorioId: IDS.cons101,
        },
        {
          medicoId: IDS.medicoPediatra,
          especialidadId: IDS.espPediatria,
          consultorioId: IDS.cons201,
        },
      ];

      for (const ag of agendas) {
        const agendaId = randomUUID();
        await client.query(
          `INSERT INTO agendas_medicas
             (id, medico_id, especialidad_id, consultorio_id, fecha, hora_inicio, hora_fin, duracion_min, fecha_apertura, publicada)
           VALUES ($1, $2, $3, $4, $5, '08:00', '10:00', 20, NOW() - INTERVAL '1 day', TRUE)`,
          [agendaId, ag.medicoId, ag.especialidadId, ag.consultorioId, fechaStr],
        );

        // 6 slots de 20 minutos: 08:00 a 10:00 (hora local Perú -05:00)
        for (let i = 0; i < 6; i++) {
          const totalMin = 8 * 60 + i * 20;
          const hIni = String(Math.floor(totalMin / 60)).padStart(2, '0');
          const mIni = String(totalMin % 60).padStart(2, '0');
          const totalFin = totalMin + 20;
          const hFin = String(Math.floor(totalFin / 60)).padStart(2, '0');
          const mFin = String(totalFin % 60).padStart(2, '0');

          const inicioIso = `${fechaStr}T${hIni}:${mIni}:00-05:00`;
          const finIso = `${fechaStr}T${hFin}:${mFin}:00-05:00`;

          await client.query(
            `INSERT INTO turnos_slots
               (id, agenda_id, medico_id, especialidad_id, consultorio_id, sede_id, fecha_hora_inicio, fecha_hora_fin, turno, estado)
             VALUES ($1, $2, $3, $4, $5, 'HUAMANGA-CENTRAL', $6, $7, 'MANANA', 'DISPONIBLE')
             ON CONFLICT (medico_id, fecha_hora_inicio) DO NOTHING`,
            [randomUUID(), agendaId, ag.medicoId, ag.especialidadId, ag.consultorioId, inicioIso, finIso],
          );
        }
      }
    }

    await client.query('COMMIT');

    console.log('\n✅ Base de datos poblada correctamente.');
    console.log('Credenciales de prueba (contraseña: valor de SEED_PASSWORD):\n');
    console.table([
      { Rol: 'ADMIN', DNI: '10000001' },
      { Rol: 'ADMISION', DNI: '10000002' },
      { Rol: 'MEDICO', DNI: '10000003' },
      { Rol: 'PACIENTE', DNI: '10000004' },
    ]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
