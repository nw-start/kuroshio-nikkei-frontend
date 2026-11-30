import { signal } from '@angular/core';
import { defer, of } from 'rxjs';
import { CrudApi, NikkeiApi } from '../contracts/nikkei-api';
import { AuthResponse, EstadoReserva, HorarioResponse, MesaRequest, MesaResponse, PlatoRequest, PlatoResponse, ReservaRequest, ReservaResponse } from '../models/nikkei';

// Datos de prueba para revisar las pantallas sin el backend.
// Quitar al integrar los servicios HTTP.
function crudLocal<P, R extends { id: number }>(iniciales: R[], convertir: (datos: P, id: number) => R): CrudApi<P, R> {
  let filas = [...iniciales];
  let siguiente = Math.max(0, ...filas.map(r => r.id)) + 1;
  const buscar = (id: number) => {
    const encontrado = filas.find(r => r.id === id);
    if (!encontrado) throw new Error('Registro de ejemplo no encontrado.');
    return encontrado;
  };
  return {
    listar: () => of([...filas]),
    obtener: id => defer(() => of(buscar(id))),
    crear: datos => defer(() => {
      const nuevo = convertir(datos, siguiente++); filas.push(nuevo); return of(nuevo);
    }),
    actualizar: (id, datos) => defer(() => {
      buscar(id); const nuevo = convertir(datos, id); filas = filas.map(r => r.id === id ? nuevo : r); return of(nuevo);
    }),
    eliminar: id => defer(() => { buscar(id); filas = filas.filter(r => r.id !== id); return of(undefined); }),
  };
}
export function crearVistaPrevia(): NikkeiApi {
  const usuario = signal<AuthResponse | null>(null);
  const mesasLocal = crudLocal<MesaRequest, MesaResponse>([
    { id: 1, codigo: 'DEMO-M01', ambiente: 'Salón', capacidad: 4, ubicacion: 'Interior', disponible: true },
    { id: 2, codigo: 'DEMO-M02', ambiente: 'Terraza', capacidad: 6, ubicacion: 'Exterior', disponible: true },
  ], (d, id) => ({ ...d, id }));
  const platosLocal = crudLocal<PlatoRequest, PlatoResponse>([
    { id: 1, codigo: 'DEMO-P01', nombre: 'Roll de ejemplo', descripcion: 'Plato ficticio para probar la pantalla.', piezas: 8, precio: 25, categoria: 'Rolls', disponible: true },
  ], (d, id) => ({ ...d, id }));
  const horarios: HorarioResponse[] = [
    { id: 1, codigo: 'DEMO-H01', turno: 'Almuerzo', horaInicio: '12:00:00', horaFin: '14:00:00', duracionHoras: 2, activo: true },
    { id: 2, codigo: 'DEMO-H02', turno: 'Cena', horaInicio: '18:00:00', horaFin: '20:00:00', duracionHoras: 2, activo: true },
  ];
  // Se actualizan las mesas y los platos antes de armar la reserva de prueba.
  let mesas = [] as MesaResponse[];
  let platos = [] as PlatoResponse[];
  const actualizarCatalogos = () => {
    mesasLocal.listar().subscribe(v => mesas = v);
    platosLocal.listar().subscribe(v => platos = v);
  };
  const reservasLocal = crudLocal<ReservaRequest, ReservaResponse>([], (d, id) => {
    actualizarCatalogos();
    const mesa = mesas.find(m => m.id === d.mesaId);
    const horario = horarios.find(h => h.id === d.horarioId);
    const plato = platos.find(p => p.id === d.platoId);
    if (!mesa || !horario) throw new Error('Seleccione una mesa y un horario de ejemplo válidos.');
    if (d.numeroPersonas > mesa.capacidad) throw new Error('La capacidad de la mesa es insuficiente.');
    return { ...d, id, codigoReserva: `DEMO-${id}`, clienteId: id, detalleReservaId: id,
      horaReserva: horario.horaInicio, horaFin: horario.horaFin, horarioCodigo: horario.codigo,
      horarioTurno: horario.turno, duracionHoras: horario.duracionHoras,
      mesaCodigo: mesa.codigo, mesaAmbiente: mesa.ambiente, mesaCapacidad: mesa.capacidad,
      platoCodigo: plato?.codigo ?? null, platoNombre: plato?.nombre ?? null, platoPrecio: plato?.precio ?? null,
      registradoPor: 'Vista previa', creadoEn: new Date().toISOString() };
  });
  return {
    auth: {
      usuario: usuario.asReadonly(),
      login: datos => defer(() => {
        if (datos.email !== 'demo@nikkei.test' || datos.password !== 'demo123') throw new Error('Use las credenciales de vista previa indicadas.');
        const sesion: AuthResponse = { id: 0, nombreCompleto: 'Usuario de ejemplo', email: datos.email, rol: 'DEMO', token: null, tipo: null };
        usuario.set(sesion); return of(sesion);
      }),
      salir: () => usuario.set(null),
    },
    reservas: {
      ...reservasLocal,
      listar: (estado?: EstadoReserva, q?: string) => defer(() => {
        let filas: ReservaResponse[] = [];
        reservasLocal.listar().subscribe(v => filas = v);
        const termino = q?.toLowerCase() ?? '';
        return of(filas.filter(r => (!estado || estado === r.estado) && (!termino ||
          [r.codigoReserva, r.clienteNombre, r.clienteEmail, r.mesaCodigo, r.mesaAmbiente, r.horarioTurno, r.experienciaNikkei, r.platoNombre]
            .some(v => v?.toLowerCase().includes(termino)))));
      }),
    },
    mesas: { ...mesasLocal, listar: (soloDisponibles = false) => defer(() => { actualizarCatalogos(); return of(mesas.filter(m => !soloDisponibles || m.disponible)); }) },
    platos: { ...platosLocal, listar: (soloDisponibles = false) => defer(() => { actualizarCatalogos(); return of(platos.filter(p => !soloDisponibles || p.disponible)); }) },
    horarios: { listar: (soloActivos = true) => of(horarios.filter(h => !soloActivos || h.activo)) },
  };
}
