import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

export const noBlanco: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && !control.value.trim() ? { blanco: true } : null;
export const longitudMinimaSinEspacios = (minimo: number): ValidatorFn => (control: AbstractControl) => {
  const valor = typeof control.value === 'string' ? control.value.trim() : '';
  return valor.length >= minimo ? null : { minlength: { requiredLength: minimo, actualLength: valor.length } };
};
export const entero: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.value == null || Number.isInteger(control.value) ? null : { entero: true };

export function mensajeError(error: unknown, alternativo: string): string {
  const e = error as { error?: { message?: string }; message?: string } | null;
  if (typeof e?.error?.message === 'string') return e.error.message;
  if (error instanceof Error && !(error as Error & { status?: number }).status) return error.message;
  return alternativo;
}
export function erroresDeCampos(form: FormGroup, error: unknown): void {
  const e = error as { error?: { fieldErrors?: Record<string, string> } } | null;
  for (const [campo, mensaje] of Object.entries(e?.error?.fieldErrors ?? {})) {
    const control = form.get(campo);
    if (control) { control.setErrors({ ...control.errors, servidor: mensaje }); control.markAsTouched(); }
  }
}
export function errorCampo(form: FormGroup, campo: string): string {
  const control = form.get(campo);
  if (!control?.touched || !control.errors) return '';
  const e = control.errors;
  if (e['servidor']) return String(e['servidor']);
  if (e['required'] || e['blanco']) return 'Campo obligatorio.';
  if (e['email']) return 'Ingrese un correo válido.';
  if (e['minlength']) return `Mínimo ${e['minlength'].requiredLength} caracteres.`;
  if (e['maxlength']) return `Máximo ${e['maxlength'].requiredLength} caracteres.`;
  if (e['min']) return `Valor mínimo: ${e['min'].min}.`;
  if (e['max']) return `Valor máximo: ${e['max'].max}.`;
  if (e['entero']) return 'Ingrese un número entero.';
  if (e['pattern']) return 'Formato no válido.';
  return 'Revise el valor ingresado.';
}
