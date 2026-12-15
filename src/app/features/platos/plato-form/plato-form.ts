import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { NIKKEI_API } from '../../../contracts/nikkei-api';
import { PlatoRequest } from '../../../models/nikkei';
import { errorCampo, erroresDeCampos, mensajeError, noBlanco, entero } from '../../../shared/form-utils';
@Component({ selector: 'app-plato-form', imports: [ReactiveFormsModule, RouterLink], templateUrl: './plato-form.html' })
export class PlatoForm implements OnInit {
  private readonly api = inject(NIKKEI_API).platos;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private id: number | null = null;
  protected readonly titulo = signal('Nuevo plato');
  protected readonly error = signal('');
  protected readonly cargando = signal(false);
  protected readonly listo = signal(false);
  protected readonly enviando = signal(false);
  protected readonly form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, noBlanco, Validators.maxLength(20)]],
    nombre: ['', [Validators.required, noBlanco, Validators.maxLength(100)]],
    descripcion: ['', [Validators.required, noBlanco, Validators.maxLength(300)]],
    piezas: [null as number | null, [Validators.required, entero, Validators.min(1), Validators.max(50)]],
    precio: [null as number | null, [Validators.required, Validators.min(0.10), Validators.max(99999999.99)]],
    categoria: ['', [Validators.required, noBlanco, Validators.maxLength(60)]],
    disponible: [true],
  });
  ngOnInit(): void { this.cargar(); }
  protected cargar(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.error.set(''); this.listo.set(false);
    if (id === null) { this.listo.set(true); return; }
    this.id = Number(id); this.titulo.set('Editar plato');
    if (!Number.isSafeInteger(this.id) || this.id <= 0) { this.error.set('Identificador inválido.'); return; }
    this.cargando.set(true);
    this.api.obtener(this.id).pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: datos => { this.form.patchValue(datos); this.listo.set(true); },
      error: err => this.error.set(mensajeError(err, 'No se pudo cargar el registro.')),
    });
  }
  protected campo(nombre: string): string { return errorCampo(this.form, nombre); }
  protected guardar(): void {
    if (!this.listo() || this.enviando()) return;
    this.error.set('');
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const datos: PlatoRequest = { ...v, codigo: v.codigo.trim(), nombre: v.nombre.trim(), descripcion: v.descripcion.trim(), categoria: v.categoria.trim(), piezas: v.piezas!, precio: v.precio! };
    this.enviando.set(true);
    const peticion = this.id === null ? this.api.crear(datos) : this.api.actualizar(this.id, datos);
    peticion.pipe(finalize(() => this.enviando.set(false))).subscribe({
      next: () => void this.router.navigate(['/platos'], { state: { mensaje: 'Registro guardado correctamente.' } }),
      error: err => { this.error.set(mensajeError(err, 'No se pudo guardar el registro.')); erroresDeCampos(this.form, err); },
    });
  }
}
