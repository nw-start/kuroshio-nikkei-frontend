import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { NIKKEI_API } from '../../../contracts/nikkei-api';
import { mensajeError, noBlanco, erroresDeCampos, errorCampo } from '../../../shared/form-utils';

@Component({ selector: 'app-registro', imports: [ReactiveFormsModule], templateUrl: './registro.html' })
export class Registro {
  private readonly api = inject(NIKKEI_API);
  private readonly fb = inject(FormBuilder);
  protected readonly mensaje = signal('');
  protected readonly error = signal('');
  protected readonly enviando = signal(false);
  protected readonly form = this.fb.nonNullable.group({
    nombreCompleto: ['', [Validators.required, noBlanco, Validators.minLength(3), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    password: ['', [Validators.required, noBlanco, Validators.minLength(6), Validators.maxLength(72)]],
    rol: ['ANFITRION', Validators.required],
  });
  protected campo(nombre: string): string { return errorCampo(this.form, nombre); }
  protected guardar(): void {
    this.error.set(''); this.mensaje.set('');
    if (this.enviando()) return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    if (new TextEncoder().encode(v.password).length > 72) { this.error.set('La contraseña no puede superar 72 bytes.'); return; }
    this.enviando.set(true);
    this.api.auth.registrar({ ...v, nombreCompleto: v.nombreCompleto.trim(), email: v.email.trim() })
      .pipe(finalize(() => this.enviando.set(false))).subscribe({
        next: user => { this.mensaje.set(`Cuenta creada: ${user.email}`); this.form.reset(); },
        error: err => { this.error.set(mensajeError(err, 'No se pudo crear la cuenta.')); erroresDeCampos(this.form, err); },
      });
  }
}
