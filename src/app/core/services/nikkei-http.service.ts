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
  MesaRequest,
  MesaResponse,
  PlatoRequest,
  PlatoResponse,
  ReservaRequest,
  ReservaResponse,
} from '../../models/nikkei';

const API_URL = 'http://localhost:8080/api';
const TOKEN_KEY = 'kuroshio_token';
const USER_KEY = 'kuroshio_usuario';

@Injectable({
  providedIn: 'root',
})
export class NikkeiHttpService implements NikkeiApi {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _usuario = signal<AuthResponse | null>(this.cargarUsuarioGuardado());

  constructor() {
    // Si hay token guardado al recargar la página, validar sesión con /auth/me
    if (localStorage.getItem(TOKEN_KEY)) {
      this.http.get<AuthResponse>(`${API_URL}/auth/me`).subscribe({
        next: (user) => {
          const token = localStorage.getItem(TOKEN_KEY);
          const actualizado: AuthResponse = { ...user, token };
          this._usuario.set(actualizado);
          localStorage.setItem(USER_KEY, JSON.stringify(actualizado));
        },
        error: () => {
          this.limpiarSesion();
        },
      });
    }
  }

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
      return raw ? (JSON.parse(raw) as AuthResponse) : null;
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