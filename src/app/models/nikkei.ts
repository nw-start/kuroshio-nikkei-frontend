export type EstadoReserva = 'PENDIENTE' | 'CONFIRMADA' | 'COMPLETADA' | 'CANCELADA';
export const ESTADOS: readonly EstadoReserva[] = ['PENDIENTE', 'CONFIRMADA', 'COMPLETADA', 'CANCELADA'];
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { nombreCompleto: string; email: string; password: string; rol: string; }
export interface AuthResponse { token: string | null; tipo: string | null; id: number; nombreCompleto: string; email: string; rol: string; }
export interface MesaRequest { codigo: string; ambiente: string; capacidad: number; ubicacion: string; disponible: boolean; }
export interface MesaResponse extends MesaRequest { id: number; }
export interface PlatoRequest { codigo: string; nombre: string; descripcion: string; piezas: number; precio: number; categoria: string; disponible: boolean; }
export interface PlatoResponse extends PlatoRequest { id: number; }
export interface HorarioResponse { id: number; codigo: string; turno: string; horaInicio: string; horaFin: string; duracionHoras: number; activo: boolean; }
export interface ReservaRequest {
  clienteNombre: string; clienteTelefono: string; clienteEmail: string;
  fechaReserva: string; horaReserva: string | null; horarioId: number; numeroPersonas: number;
  experienciaNikkei: string; notasEspeciales: string | null; estado: EstadoReserva;
  mesaId: number; platoId: number | null;
}
export interface ReservaResponse extends ReservaRequest {
  id: number; codigoReserva: string; clienteId: number; horaReserva: string; horaFin: string;
  horarioCodigo: string; horarioTurno: string; duracionHoras: number; detalleReservaId: number | null;
  mesaCodigo: string; mesaAmbiente: string; mesaCapacidad: number;
  platoCodigo: string | null; platoNombre: string | null; platoPrecio: number | null;
  registradoPor: string; creadoEn: string;
}
export interface ApiErrorResponse { timestamp: string; status: number; error: string; message: string; fieldErrors: Record<string, string> | null; }
