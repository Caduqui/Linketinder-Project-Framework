import { FormControl, ValidatorFn } from '@angular/forms';

/**
 * Campo de texto não nulo, que começa vazio, com os validadores dados.
 *
 * @author Guilherme Lima Conte
 */
export function campoDeTexto(...validadores: ValidatorFn[]): FormControl<string> {
  return new FormControl('', { nonNullable: true, validators: validadores });
}
