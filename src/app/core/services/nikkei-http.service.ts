import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { NikkeiApi } from '../../contracts/nikkei-api';
import {
  AuthResponse,
  EstadoReserva,
  HorarioResponse,
  LoginRequest,
  RegisterRequest,
  MesaRequest,
  MesaResponse,
  PlatoRequest,
  PlatoResponse,
  ReservaRequest,
  ReservaResponse,
} from '../../models/nikkei';

import { API_URL, TOKEN_KEY, USER_KEY } from '../../api.config';

@Injectable({
  providedIn: 'root',
})
export class NikkeiHttpService implements NikkeiApi {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _usuario = signal<AuthResponse | null>(this.cargarUsuarioGuardado());

  auth = {
    usuario: this._usuario.asReadonly(),
    login: (datos: LoginRequest): Observable<AuthResponse> => {
      return this.http.post<AuthResponse>(`${API_URL}/auth/login`, datos).pipe(
        tap((resp) => {
          if (resp.token) {
            localStorage.setItem(TOKEN_KEY, resp.token);
          }
          localStorage.setItem(USER_KEY, JSON.stringify(resp));
          this._usuario.set(resp);
        })
      );
    },
    perfil: (): Observable<AuthResponse> => this.http.get<AuthResponse>(`${API_URL}/auth/me`).pipe(
      tap(user => {
        const actualizado = { ...user, token: localStorage.getItem(TOKEN_KEY) };
        this._usuario.set(actualizado);
        localStorage.setItem(USER_KEY, JSON.stringify(actualizado));
      }),
    ),
    registrar: (datos: RegisterRequest): Observable<AuthResponse> =>
      this.http.post<AuthResponse>(`${API_URL}/auth/register`, datos),
    salir: (): void => {
      this.limpiarSesion();
      this.router.navigate(['/login']);
    },
  };

  reservas = {
    listar: (estado?: EstadoReserva, q?: string): Observable<ReservaResponse[]> => {
      let params = new HttpParams();
      if (estado) params = params.set('estado', estado);
      if (q && q.trim()) params = params.set('q', q.trim());
      return this.http.get<ReservaResponse[]>(`${API_URL}/reservas`, { params });
    },
    obtener: (id: number): Observable<ReservaResponse> => {
      return this.http.get<ReservaResponse>(`${API_URL}/reservas/${id}`);
    },
    crear: (datos: ReservaRequest): Observable<ReservaResponse> => {
      const payload: ReservaRequest = { ...datos, horaReserva: null };
      return this.http.post<ReservaResponse>(`${API_URL}/reservas`, payload);
    },
    actualizar: (id: number, datos: ReservaRequest): Observable<ReservaResponse> => {
      const payload: ReservaRequest = { ...datos, horaReserva: null };
      return this.http.put<ReservaResponse>(`${API_URL}/reservas/${id}`, payload);
    },
    eliminar: (id: number): Observable<void> => {
      return this.http.delete<void>(`${API_URL}/reservas/${id}`);
    },
  };

  mesas = {
    listar: (soloDisponibles?: boolean): Observable<MesaResponse[]> => {
      let params = new HttpParams();
      if (soloDisponibles !== undefined) {
        params = params.set('soloDisponibles', String(soloDisponibles));
      }
      return this.http.get<MesaResponse[]>(`${API_URL}/mesas`, { params });
    },
    obtener: (id: number): Observable<MesaResponse> => {
      return this.http.get<MesaResponse>(`${API_URL}/mesas/${id}`);
    },
    crear: (datos: MesaRequest): Observable<MesaResponse> => {
      return this.http.post<MesaResponse>(`${API_URL}/mesas`, datos);
    },
    actualizar: (id: number, datos: MesaRequest): Observable<MesaResponse> => {
      return this.http.put<MesaResponse>(`${API_URL}/mesas/${id}`, datos);
    },
    eliminar: (id: number): Observable<void> => {
      return this.http.delete<void>(`${API_URL}/mesas/${id}`);
    },
  };

  platos = {
    listar: (soloDisponibles?: boolean): Observable<PlatoResponse[]> => {
      let params = new HttpParams();
      if (soloDisponibles !== undefined) {
        params = params.set('soloDisponibles', String(soloDisponibles));
      }
      return this.http.get<PlatoResponse[]>(`${API_URL}/platos`, { params });
    },
    obtener: (id: number): Observable<PlatoResponse> => {
      return this.http.get<PlatoResponse>(`${API_URL}/platos/${id}`);
    },
    crear: (datos: PlatoRequest): Observable<PlatoResponse> => {
      return this.http.post<PlatoResponse>(`${API_URL}/platos`, datos);
    },
    actualizar: (id: number, datos: PlatoRequest): Observable<PlatoResponse> => {
      return this.http.put<PlatoResponse>(`${API_URL}/platos/${id}`, datos);
    },
    eliminar: (id: number): Observable<void> => {
      return this.http.delete<void>(`${API_URL}/platos/${id}`);
    },
  };

  horarios = {
    obtener: (id: number): Observable<HorarioResponse> => this.http.get<HorarioResponse>(`${API_URL}/horarios/${id}`),
    listar: (soloActivos?: boolean): Observable<HorarioResponse[]> => {
      let params = new HttpParams();
      if (soloActivos !== undefined) {
        params = params.set('soloActivos', String(soloActivos));
      }
      return this.http.get<HorarioResponse[]>(`${API_URL}/horarios`, { params });
    },
  };

  private cargarUsuarioGuardado(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw && localStorage.getItem(TOKEN_KEY) ? (JSON.parse(raw) as AuthResponse) : null;
    } catch {
      return null;
    }
  }

  private limpiarSesion(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._usuario.set(null);
  }
}