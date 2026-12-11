import { FormGroup } from '@angular/forms';

/**
 *
 * @author Guilherme Lima Conte
 */
export function lerValoresAparados<F extends FormGroup>(
  form: F,
  camposSemAparar: readonly string[] = ['senha'],
): ReturnType<F['getRawValue']> {
  const valores: Record<string, unknown> = form.getRawValue();

  return Object.fromEntries(
    Object.entries(valores).map(([campo, valor]) => [
      campo,
      typeof valor === 'string' && !camposSemAparar.includes(campo) ? valor.trim() : valor,
    ]),
  ) as ReturnType<F['getRawValue']>;
}
