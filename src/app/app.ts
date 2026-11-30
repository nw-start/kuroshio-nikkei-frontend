import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NIKKEI_API, VISTA_PREVIA } from './contracts/nikkei-api';
@Component({ selector: 'app-root', imports: [RouterOutlet, RouterLink, RouterLinkActive], templateUrl: './app.html' })
export class App {
  private readonly api = inject(NIKKEI_API);
  private readonly router = inject(Router);
  protected readonly vistaPrevia = inject(VISTA_PREVIA);
  protected readonly usuario = this.api.auth.usuario;
  protected salir(): void { this.api.auth.salir(); void this.router.navigate(['/login']); }
}
