jest.mock('@nestjs/jwt', () => ({
  JwtService: jest.fn(),
}));
jest.mock('@nestjs/passport', () => ({
  AuthGuard: () => class {},
}));

import { AuthController } from '../../src/modulos/auth/presentacion/auth.controller';
import { LoginUseCase } from '../../src/modulos/auth/aplicacion/login.use-case';
import { RegistroUseCase } from '../../src/modulos/auth/aplicacion/registro.use-case';
import { AuditoriaController } from '../../src/modulos/auditoria/presentacion/auditoria.controller';
import { AuditoriaRepositoryPort } from '../../src/modulos/auditoria/dominio/auditoria-repository.port';
import { PacientesController } from '../../src/modulos/pacientes/presentacion/pacientes.controller';
import { ValidarIdentidadUseCase } from '../../src/modulos/pacientes/aplicacion/validar-identidad.use-case';
import { Paciente } from '../../src/modulos/pacientes/dominio/paciente.entity';
import {
  WhatsAppCloudAdapter,
  TwilioSmsAdapter,
} from '../../src/modulos/notificaciones/infraestructura/notificacion-adapters';
import { Roles, ROLES_KEY } from '../../src/modulos/auth/infraestructura/roles.decorator';

describe('Spec 004 — Controllers, Entity y Adapters', () => {
  describe('AuthController', () => {
    it('delega login y registro a los casos de uso correspondientes', async () => {
      const loginUC = {
        ejecutar: jest.fn().mockResolvedValue({
          accessToken: 'jwt-123',
          expiresIn: 3600,
          rol: 'PACIENTE',
          usuarioId: 'u-1',
        }),
      } as unknown as LoginUseCase;

      const registroUC = {
        ejecutar: jest.fn().mockResolvedValue({ id: 'u-1' }),
      } as unknown as RegistroUseCase;

      const controller = new AuthController(loginUC, registroUC);

      const loginRes = await controller.login({ dni: '12345678', password: 'secret123' });
      expect(loginRes.accessToken).toBe('jwt-123');

      const regRes = await controller.registro({
        dni: '12345678',
        password: 'secret123',
        rol: 'PACIENTE',
      });
      expect(regRes.id).toBe('u-1');
    });

    it('el decorador @Roles asigna metadata de roles', () => {
      class Dummy {
        @Roles('ADMIN', 'ADMISION')
        metodo() {}
      }
      const roles = Reflect.getMetadata(ROLES_KEY, Dummy.prototype.metodo);
      expect(roles).toEqual(['ADMIN', 'ADMISION']);
    });
  });

  describe('AuditoriaController', () => {
    let controller: AuditoriaController;
    let repo: jest.Mocked<AuditoriaRepositoryPort>;

    beforeEach(() => {
      repo = {
        registrar: jest.fn(),
        buscarPorCitaId: jest.fn().mockResolvedValue([{ operacion: 'cita.reservada' }]),
        buscarPorCodigoReserva: jest.fn().mockResolvedValue([{ operacion: 'cita.checkin' }]),
        buscarPorDni: jest.fn().mockResolvedValue([{ operacion: 'cita.cancelada' }]),
        reporteOcupacion: jest.fn().mockResolvedValue([{ operacion: 'cita.reservada', total: 5 }]),
      };
      controller = new AuditoriaController(repo);
    });

    it('consulta por citaId, codigoReserva, dni y retorna [] sin filtros', async () => {
      expect(await controller.consultar('cita-1')).toHaveLength(1);
      expect(await controller.consultar(undefined, 'CIT-123456')).toHaveLength(1);
      expect(await controller.consultar(undefined, undefined, '12345678')).toHaveLength(1);
      expect(await controller.consultar()).toEqual([]);
    });

    it('genera reporte de ocupación por rango de fechas', async () => {
      const rep = await controller.reporteOcupacion('2026-01-01', '2026-12-31');
      expect(rep).toEqual([{ operacion: 'cita.reservada', total: 5 }]);
      expect(repo.reporteOcupacion).toHaveBeenCalledTimes(1);
    });
  });

  describe('PacientesController y Paciente Entity', () => {
    it('delega validarIdentidad y buscarPorDni al caso de uso', async () => {
      const uc = {
        ejecutar: jest.fn().mockResolvedValue({
          dni: '12345678',
          nombres: 'ANA',
          apellidos: 'PEREZ',
          validacionReniec: true,
          cobertura: 'SIS',
          estadoCobertura: 'ACTIVO',
        }),
      } as unknown as ValidarIdentidadUseCase;

      const controller = new PacientesController(uc);
      const val = await controller.validarIdentidad('12345678');
      expect(val.cobertura).toBe('SIS');

      const buscado = await controller.buscarPorDni('12345678');
      expect(buscado.nombres).toBe('ANA');
    });

    it('Paciente construye la entidad y calcula nombreCompleto', () => {
      const paciente = new Paciente({
        id: 'p-1',
        dni: '12345678',
        nombres: 'MARIA',
        apellidos: 'GOMEZ',
        cobertura: 'SIS',
        validacionReniec: true,
        activo: true,
      });
      expect(paciente.nombreCompleto).toBe('MARIA GOMEZ');
    });
  });

  describe('Notificacion Adapters', () => {
    it('WhatsAppCloudAdapter soporta WHATSAPP y envía mensaje', async () => {
      const adapter = new WhatsAppCloudAdapter();
      expect(adapter.soportaCanal('WHATSAPP')).toBe(true);
      expect(adapter.soportaCanal('SMS')).toBe(false);
      const res = await adapter.enviar({
        destinatario: '+51999111222',
        canal: 'WHATSAPP',
        mensaje: 'Cita confirmada',
      });
      expect(res.exitoso).toBe(true);
    });

    it('TwilioSmsAdapter soporta SMS y envía mensaje', async () => {
      const adapter = new TwilioSmsAdapter();
      expect(adapter.soportaCanal('SMS')).toBe(true);
      expect(adapter.soportaCanal('EMAIL')).toBe(false);
      const res = await adapter.enviar({
        destinatario: '+51999111222',
        canal: 'SMS',
        mensaje: 'Cita cancelada',
      });
      expect(res.exitoso).toBe(true);
    });
  });
});
