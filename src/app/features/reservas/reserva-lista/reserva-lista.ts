import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { NIKKEI_API } from '../../../contracts/nikkei-api';
import { ReservaResponse, ESTADOS, EstadoReserva } from '../../../models/nikkei';
import { mensajeError } from '../../../shared/form-utils';
import { FormsModule } from '@angular/forms';

@Component({ selector: 'app-reserva-lista', imports: [RouterLink, FormsModule], templateUrl: './reserva-lista.html' })
export class ReservaLista implements OnInit {
  private readonly api = inject(NIKKEI_API).reservas;
  protected readonly registros = signal<ReservaResponse[]>([]);
  protected readonly cargando = signal(false);
  protected readonly eliminando = signal(false);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly seleccionado = signal<ReservaResponse | null>(null);
  protected readonly estados = ESTADOS; protected estado: EstadoReserva | '' = ''; protected q = '';
  ngOnInit(): void { this.mensaje.set(history.state?.mensaje ?? ''); this.listar(); }
  protected listar(): void {
    if (this.cargando() || this.eliminando()) return;
    this.error.set(''); this.cargando.set(true);
    this.api.listar(this.estado || undefined, this.q.trim() || undefined).pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: datos => this.registros.set(datos),
      error: err => { this.registros.set([]); this.error.set(mensajeError(err, 'No se pudo cargar el listado.')); },
    });
  }
  protected confirmar(registro: ReservaResponse): void { this.seleccionado.set(registro); this.error.set(''); this.mensaje.set(''); }
  protected eliminar(): void {
    const registro = this.seleccionado();
    if (!registro || this.eliminando()) return;
    this.error.set(''); this.eliminando.set(true);
    this.api.eliminar(registro.id).pipe(finalize(() => this.eliminando.set(false))).subscribe({
      next: () => { this.eliminando.set(false); this.seleccionado.set(null); this.mensaje.set('Registro eliminado correctamente.'); this.listar(); },
      error: err => { this.seleccionado.set(null); this.error.set(mensajeError(err, 'No se pudo eliminar el registro.')); },
    });
  }
}
