export type Rol = 'PACIENTE' | 'ADMISION' | 'MEDICO' | 'ADMIN';

export interface UsuarioSesion {
  usuarioId: string;
  dni?: string;
  rol: Rol;
  accessToken: string;
}

export interface TokenResponse {
  accessToken: string;
  expiresIn: number;
  rol: Rol;
  usuarioId: string;
}

export interface Especialidad {
  id: string;
  nombre: string;
  codigo?: string;
}

export interface Medico {
  id: string;
  nombres: string;
  apellidos: string;
  cmp?: string;
  especialidadId: string;
}

export interface SlotDisponible {
  slotId: string;
  agendaId: string;
  medicoId: string;
  especialidadId: string;
  consultorioId: string;
  sedeId: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  turno: 'MANANA' | 'TARDE';
}

export interface CitaItem {
  id: string;
  codigoReserva: string;
  slotId: string;
  pacienteId: string;
  medicoId: string;
  especialidadId: string;
  fechaHoraInicio: string;
  estado: string;
  esSobrecupo: boolean;
  motivoSobrecupo: string | null;
}

export interface ValidacionIdentidadResultado {
  dni: string;
  nombres: string;
  apellidos: string;
  validacionReniec: boolean;
  cobertura: string;
  estadoCobertura: string;
}

export interface EventoAuditoria {
  citaId?: string;
  codigoReserva?: string;
  usuarioId?: string;
  usuarioDni?: string;
  ip?: string;
  operacion: string;
  estadoAnterior?: string;
  estadoNuevo?: string;
  ocurridoEn?: string;
}

export interface ReporteOcupacionItem {
  operacion: string;
  total: number;
}
