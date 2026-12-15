import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NIKKEI_API } from './contracts/nikkei-api';
@Component({ selector: 'app-root', imports: [RouterOutlet, RouterLink, RouterLinkActive], templateUrl: './app.html' })
export class App {
  private readonly api = inject(NIKKEI_API);
  private readonly router = inject(Router);
  protected readonly usuario = this.api.auth.usuario;
  protected salir(): void { this.api.auth.salir(); void this.router.navigate(['/login']); }
}
