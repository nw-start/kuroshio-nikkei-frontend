import { InjectionToken, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthResponse, EstadoReserva, HorarioResponse, LoginRequest, MesaRequest, MesaResponse, PlatoRequest, PlatoResponse, ReservaRequest, ReservaResponse } from '../models/nikkei';

// Métodos que utilizan las pantallas para consultar y guardar datos.
export interface CrudApi<P, R> {
  listar(): Observable<R[]>;
  obtener(id: number): Observable<R>;
  crear(datos: P): Observable<R>;
  actualizar(id: number, datos: P): Observable<R>;
  eliminar(id: number): Observable<void>;
}
export interface NikkeiApi {
  auth: {
    usuario: Signal<AuthResponse | null>;
    login(datos: LoginRequest): Observable<AuthResponse>;
    salir(): void;
  };
  reservas: CrudApi<ReservaRequest, ReservaResponse> & {
    listar(estado?: EstadoReserva, q?: string): Observable<ReservaResponse[]>;
  };
  mesas: CrudApi<MesaRequest, MesaResponse> & { listar(soloDisponibles?: boolean): Observable<MesaResponse[]>; };
  platos: CrudApi<PlatoRequest, PlatoResponse> & { listar(soloDisponibles?: boolean): Observable<PlatoResponse[]>; };
  horarios: { listar(soloActivos?: boolean): Observable<HorarioResponse[]>; };
}
export const NIKKEI_API = new InjectionToken<NikkeiApi>('NIKKEI_API');

export const VISTA_PREVIA = new InjectionToken<boolean>('VISTA_PREVIA', { factory: () => false });
