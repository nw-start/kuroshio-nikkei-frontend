import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { NIKKEI_API } from '../../../contracts/nikkei-api';
import { MesaResponse } from '../../../models/nikkei';
import { mensajeError } from '../../../shared/form-utils';


@Component({ selector: 'app-mesa-lista', imports: [RouterLink], templateUrl: './mesa-lista.html' })
export class MesaLista implements OnInit {
  private readonly api = inject(NIKKEI_API).mesas;
  protected readonly registros = signal<MesaResponse[]>([]);
  protected readonly cargando = signal(false);
  protected readonly eliminando = signal(false);
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly seleccionado = signal<MesaResponse | null>(null);

  ngOnInit(): void { this.mensaje.set(history.state?.mensaje ?? ''); this.listar(); }
  protected listar(): void {
    if (this.cargando() || this.eliminando()) return;
    this.error.set(''); this.cargando.set(true);
    this.api.listar().pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: datos => this.registros.set(datos),
      error: err => { this.registros.set([]); this.error.set(mensajeError(err, 'No se pudo cargar el listado.')); },
    });
  }
  protected confirmar(registro: MesaResponse): void { this.seleccionado.set(registro); this.error.set(''); this.mensaje.set(''); }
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
