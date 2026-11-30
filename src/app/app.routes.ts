import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { ReservaLista } from './features/reservas/reserva-lista/reserva-lista';
import { ReservaForm } from './features/reservas/reserva-form/reserva-form';
import { MesaLista } from './features/mesas/mesa-lista/mesa-lista';
import { MesaForm } from './features/mesas/mesa-form/mesa-form';
import { PlatoLista } from './features/platos/plato-lista/plato-lista';
import { PlatoForm } from './features/platos/plato-form/plato-form';

// Falta agregar el guard al conectar el login.
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'reservas', component: ReservaLista },
  { path: 'reservas/nueva', component: ReservaForm },
  { path: 'reservas/editar/:id', component: ReservaForm },
  { path: 'mesas', component: MesaLista },
  { path: 'mesas/nueva', component: MesaForm },
  { path: 'mesas/editar/:id', component: MesaForm },
  { path: 'platos', component: PlatoLista },
  { path: 'platos/nuevo', component: PlatoForm },
  { path: 'platos/editar/:id', component: PlatoForm },
  { path: '**', redirectTo: 'login' },
];
