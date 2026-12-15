import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth.guard';
import { Login } from './features/auth/login/login';
import { MesaForm } from './features/mesas/mesa-form/mesa-form';
import { MesaLista } from './features/mesas/mesa-lista/mesa-lista';
import { PlatoForm } from './features/platos/plato-form/plato-form';
import { PlatoLista } from './features/platos/plato-lista/plato-lista';
import { ReservaForm } from './features/reservas/reserva-form/reserva-form';
import { ReservaLista } from './features/reservas/reserva-lista/reserva-lista';

import { Registro } from './features/auth/registro/registro';
import { Horarios } from './features/horarios/horarios';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'reservas', component: ReservaLista, canActivate: [authGuard] },
  { path: 'reservas/nueva', component: ReservaForm, canActivate: [authGuard] },
  { path: 'reservas/editar/:id', component: ReservaForm, canActivate: [authGuard] },
  { path: 'mesas', component: MesaLista, canActivate: [authGuard] },
  { path: 'mesas/nueva', component: MesaForm, canActivate: [authGuard] },
  { path: 'mesas/editar/:id', component: MesaForm, canActivate: [authGuard] },
  { path: 'platos', component: PlatoLista, canActivate: [authGuard] },
  { path: 'platos/nuevo', component: PlatoForm, canActivate: [authGuard] },
  { path: 'platos/editar/:id', component: PlatoForm, canActivate: [authGuard] },
  { path: 'horarios', component: Horarios, canActivate: [authGuard] },
  { path: 'usuarios/nuevo', component: Registro, canActivate: [adminGuard] },
  { path: '**', redirectTo: 'login' },
];