import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_URL, TOKEN_KEY, USER_KEY } from '../../api.config';
import { NIKKEI_API } from '../../contracts/nikkei-api';
import { AuthResponse, MesaRequest, PlatoRequest, ReservaRequest } from '../../models/nikkei';
import { jwtInterceptor } from '../interceptors/jwt.interceptor';
import { NikkeiHttpService } from './nikkei-http.service';

const usuario: AuthResponse = { token: 'token-prueba', tipo: 'Bearer', id: 1,
  nombreCompleto: 'Admin Demo', email: 'admin@example.test', rol: 'ADMIN' };
const mesa: MesaRequest = { codigo: 'M-TEST', ambiente: 'Salón', capacidad: 4,
  ubicacion: 'Prueba', disponible: true };
const plato: PlatoRequest = { codigo: 'P-TEST', nombre: 'Roll test', descripcion: 'Prueba',
  piezas: 10, precio: 25, categoria: 'Rolls', disponible: true };
const reserva: ReservaRequest = { clienteNombre: 'Cliente Demo', clienteTelefono: '900000001',
  clienteEmail: 'cliente@example.test', fechaReserva: '2027-01-01', horaReserva: null,
  horarioId: 1, numeroPersonas: 2, experienciaNikkei: 'Carta Nikkei', notasEspeciales: null,
  estado: 'PENDIENTE', mesaId: 1, platoId: null };

describe('NikkeiHttpService e interceptor JWT', () => {
  let api: NikkeiHttpService;
  let http: HttpTestingController;
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]),
      provideHttpClient(withInterceptors([jwtInterceptor])), provideHttpClientTesting(),
      { provide: NIKKEI_API, useExisting: NikkeiHttpService }] });
    api = TestBed.inject(NikkeiHttpService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); localStorage.clear(); });

  it('login envía POST sin Bearer y conserva la sesión; perfil consulta GET', () => {
    api.auth.login({ email: usuario.email, password: 'prueba123' }).subscribe();
    const login = http.expectOne(`${API_URL}/auth/login`);
    expect(login.request.method).toBe('POST');
    expect(login.request.headers.has('Authorization')).toBe(false);
    login.flush(usuario);
    expect(localStorage.getItem(TOKEN_KEY)).toBe(usuario.token);
    api.auth.perfil().subscribe();
    const perfil = http.expectOne(`${API_URL}/auth/me`);
    expect(perfil.request.method).toBe('GET');
    expect(perfil.request.headers.get('Authorization')).toBe('Bearer token-prueba');
    perfil.flush({ ...usuario, token: null });
    expect(api.auth.usuario()?.email).toBe(usuario.email);
  });

  it('registro administrativo POST no reemplaza el token del administrador', () => {
    localStorage.setItem(TOKEN_KEY, 'token-prueba');
    api.auth.registrar({ nombreCompleto: 'Nuevo usuario', email: 'nuevo@example.test', password: 'prueba123', rol: 'ANFITRION' }).subscribe();
    const req = http.expectOne(`${API_URL}/auth/register`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-prueba');
    req.flush({ ...usuario, token: null, rol: 'ANFITRION' }, { status: 201, statusText: 'Created' });
    expect(localStorage.getItem(TOKEN_KEY)).toBe('token-prueba');
  });

  it('consume las 15 operaciones CRUD de reservas, mesas y platos', () => {
    localStorage.setItem(TOKEN_KEY, 'token-prueba');
    const comprobar = <P, R>(ruta: string, crud: import('../../contracts/nikkei-api').CrudApi<P, R>, datos: P) => {
      crud.listar().subscribe(); let req = http.expectOne(`${API_URL}/${ruta}`);
      expect(req.request.method).toBe('GET'); req.flush([]);
      crud.obtener(1).subscribe(); req = http.expectOne(`${API_URL}/${ruta}/1`);
      expect(req.request.method).toBe('GET'); req.flush({ id: 1 });
      crud.crear(datos).subscribe(); req = http.expectOne(`${API_URL}/${ruta}`);
      expect(req.request.method).toBe('POST'); expect(req.request.body).toEqual(datos); req.flush({ id: 1 });
      crud.actualizar(1, datos).subscribe(); req = http.expectOne(`${API_URL}/${ruta}/1`);
      expect(req.request.method).toBe('PUT'); expect(req.request.body).toEqual(datos); req.flush({ id: 1 });
      crud.eliminar(1).subscribe(); req = http.expectOne(`${API_URL}/${ruta}/1`);
      expect(req.request.method).toBe('DELETE'); req.flush(null, { status: 204, statusText: 'No Content' });
    };
    comprobar('reservas', api.reservas, reserva);
    comprobar('mesas', api.mesas, mesa);
    comprobar('platos', api.platos, plato);
  });

  it('consulta lista y detalle de horarios con GET', () => {
    api.horarios.listar(false).subscribe();
    const lista = http.expectOne(`${API_URL}/horarios?soloActivos=false`);
    expect(lista.request.method).toBe('GET'); lista.flush([]);
    api.horarios.obtener(1).subscribe();
    const detalle = http.expectOne(`${API_URL}/horarios/1`);
    expect(detalle.request.method).toBe('GET'); detalle.flush({ id: 1 });
  });

  it('401 de una ruta privada elimina la sesión y redirige a login', () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    localStorage.setItem(TOKEN_KEY, 'vencido'); localStorage.setItem(USER_KEY, JSON.stringify(usuario));
    api.mesas.listar().subscribe({ error: () => undefined });
    http.expectOne(`${API_URL}/mesas`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(USER_KEY)).toBeNull();
    expect(api.auth.usuario()).toBeNull(); expect(navegar).toHaveBeenCalledWith(['/login']);
  });
});
