import { Component, inject, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { NIKKEI_API } from '../../contracts/nikkei-api';
import { HorarioResponse } from '../../models/nikkei';
import { mensajeError } from '../../shared/form-utils';

@Component({ selector: 'app-horarios', templateUrl: './horarios.html' })
export class Horarios implements OnInit {
  private readonly api = inject(NIKKEI_API);
  protected readonly horarios = signal<HorarioResponse[]>([]);
  protected readonly detalle = signal<HorarioResponse | null>(null);
  protected readonly error = signal('');
  protected readonly cargando = signal(false);
  ngOnInit(): void { this.cargar(); }
  protected cargar(): void {
    this.cargando.set(true); this.error.set(''); this.detalle.set(null);
    this.api.horarios.listar(false).pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: datos => this.horarios.set(datos),
      error: err => this.error.set(mensajeError(err, 'No se pudieron consultar los horarios.')),
    });
  }
  protected ver(id: number): void {
    this.error.set(''); this.detalle.set(null); this.cargando.set(true);
    this.api.horarios.obtener(id).pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: dato => this.detalle.set(dato),
      error: err => this.error.set(mensajeError(err, 'No se pudo consultar el horario.')),
    });
  }
}
