import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { NIKKEI_API } from '../../../contracts/nikkei-api';
import { ESTADOS, EstadoReserva, HorarioResponse, MesaResponse, PlatoResponse, ReservaRequest, ReservaResponse } from '../../../models/nikkei';
import { errorCampo, erroresDeCampos, mensajeError, noBlanco, entero, longitudMinimaSinEspacios } from '../../../shared/form-utils';
@Component({ selector: 'app-reserva-form', imports: [ReactiveFormsModule, RouterLink], templateUrl: './reserva-form.html' })
export class ReservaForm implements OnInit {
  private readonly api = inject(NIKKEI_API);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private id: number | null = null;
  protected readonly titulo = signal('Nueva reserva');
  protected readonly error = signal('');
  protected readonly cargando = signal(false);
  protected readonly listo = signal(false);
  protected readonly enviando = signal(false);
  protected readonly mesas = signal<MesaResponse[]>([]);
  protected readonly horarios = signal<HorarioResponse[]>([]);
  protected readonly platos = signal<PlatoResponse[]>([]);
  protected readonly estados = ESTADOS;
  protected readonly form = this.fb.nonNullable.group({
    clienteNombre: ['', [Validators.required, noBlanco, longitudMinimaSinEspacios(3), Validators.maxLength(120)]],
    clienteTelefono: ['', [Validators.required, noBlanco, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
    clienteEmail: ['', [Validators.required, Validators.email, noBlanco]],
    fechaReserva: ['', Validators.required],
    horarioId: [null as number | null, Validators.required],
    numeroPersonas: [null as number | null, [Validators.required, entero, Validators.min(1), Validators.max(20)]],
    experienciaNikkei: ['Carta Nikkei', [Validators.required, noBlanco, Validators.maxLength(80)]],
    notasEspeciales: ['', Validators.maxLength(300)],
    estado: ['PENDIENTE' as EstadoReserva, Validators.required],
    mesaId: [null as number | null, Validators.required],
    platoId: [null as number | null],
  });
  ngOnInit(): void { this.cargar(); }
  protected cargar(): void {
    if (this.cargando()) return;
    this.error.set(''); this.listo.set(false);
    const id = this.route.snapshot.paramMap.get('id');
    this.id = id === null ? null : Number(id);
    if (this.id !== null) {
      this.titulo.set('Editar reserva');
      if (!Number.isSafeInteger(this.id) || this.id <= 0) { this.error.set('Identificador inválido.'); return; }
    }
    this.cargando.set(true);
    // Al editar, también se cargan las opciones deshabilitadas para conservar la selección.
    forkJoin({
      mesas: this.api.mesas.listar(this.id === null),
      horarios: this.api.horarios.listar(this.id === null),
      platos: this.api.platos.listar(this.id === null),
      reserva: this.id === null ? of(null) : this.api.reservas.obtener(this.id),
    }).pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: ({ mesas, horarios, platos, reserva }) => {
        this.mesas.set(mesas.filter(m => m.disponible || m.id === reserva?.mesaId));
        this.horarios.set(horarios.filter(h => h.activo || h.id === reserva?.horarioId));
        this.platos.set(platos.filter(p => p.disponible || p.id === reserva?.platoId));
        if (reserva) this.cargarReserva(reserva);
        this.listo.set(true);
      },
      error: err => this.error.set(mensajeError(err, 'No se pudieron cargar los datos de la reserva.')),
    });
  }
  private cargarReserva(r: ReservaResponse): void {
    this.form.patchValue({ ...r, notasEspeciales: r.notasEspeciales ?? '' });
  }
  protected campo(nombre: string): string { return errorCampo(this.form, nombre); }
  protected capacidadExcedida(): boolean {
    const mesa = this.mesas().find(m => m.id === this.form.controls.mesaId.value);
    const personas = this.form.controls.numeroPersonas.value;
    return !!mesa && personas !== null && personas > mesa.capacidad;
  }
  protected guardar(): void {
    if (!this.listo() || this.enviando()) return;
    this.error.set('');
    if (this.form.invalid || this.capacidadExcedida()) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const datos: ReservaRequest = {
      ...v,
      clienteNombre: v.clienteNombre.trim(), clienteTelefono: v.clienteTelefono, clienteEmail: v.clienteEmail.trim(),
      experienciaNikkei: v.experienciaNikkei.trim(), notasEspeciales: v.notasEspeciales.trim() || null,
      horarioId: v.horarioId!, mesaId: v.mesaId!, numeroPersonas: v.numeroPersonas!,
      horaReserva: null, // El backend toma la hora del horario seleccionado.
    };
    this.enviando.set(true);
    const peticion = this.id === null ? this.api.reservas.crear(datos) : this.api.reservas.actualizar(this.id, datos);
    peticion.pipe(finalize(() => this.enviando.set(false))).subscribe({
      next: () => void this.router.navigate(['/reservas'], { state: { mensaje: 'Reserva guardada correctamente.' } }),
      error: err => { this.error.set(mensajeError(err, 'No se pudo guardar la reserva.')); erroresDeCampos(this.form, err); },
    });
  }
}
