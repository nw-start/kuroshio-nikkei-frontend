import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { NIKKEI_API, VISTA_PREVIA } from '../../../contracts/nikkei-api';
import { errorCampo, erroresDeCampos, mensajeError, noBlanco } from '../../../shared/form-utils';
@Component({ selector: 'app-login', imports: [ReactiveFormsModule], templateUrl: './login.html' })
export class Login {
  private readonly api = inject(NIKKEI_API);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  protected readonly vistaPrevia = inject(VISTA_PREVIA);
  protected readonly error = signal('');
  protected readonly enviando = signal(false);
  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, noBlanco]],
    password: ['', [Validators.required, noBlanco, Validators.minLength(6), Validators.maxLength(100)]],
  });
  protected campo(nombre: string): string { return errorCampo(this.form, nombre); }
  protected ingresar(): void {
    if (this.enviando()) return;
    this.error.set('');
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.enviando.set(true);
    const datos = this.form.getRawValue();
    this.api.auth.login({ ...datos, email: datos.email.trim() }).pipe(finalize(() => this.enviando.set(false))).subscribe({
      next: () => { this.form.reset(); void this.router.navigate(['/reservas']); },
      error: err => { this.error.set(mensajeError(err, 'No se pudo iniciar sesión.')); erroresDeCampos(this.form, err); },
    });
  }
}
