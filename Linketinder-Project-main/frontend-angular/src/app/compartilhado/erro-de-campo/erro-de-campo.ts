import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

import { mensagemDeErro } from '../../formularios/mensagens-de-erro';

/**
 * Erro de um campo do formulário, mostrado depois que o campo é tocado. Cita o campo e nunca o
 * valor digitado.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-erro-de-campo',
  template: `
    @if (mensagem; as texto) {
      <small class="erro-de-campo" [id]="id()">{{ texto }}</small>
    }
  `,
})
export class ErroDeCampo {
  readonly controle = input.required<AbstractControl>();
  readonly campo = input.required<string>();
  readonly id = input<string>();

  protected get mensagem(): string | null {
    const controle = this.controle();
    return controle.touched && controle.invalid
      ? mensagemDeErro(this.campo(), controle.errors)
      : null;
  }
}
