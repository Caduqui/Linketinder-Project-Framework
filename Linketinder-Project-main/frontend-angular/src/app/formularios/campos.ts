import { FormControl, ValidatorFn } from '@angular/forms';

/**
 *
 * @author Guilherme Lima Conte
 */
export function campoDeTexto(...validadores: ValidatorFn[]): FormControl<string> {
  return new FormControl('', { nonNullable: true, validators: validadores });
}
