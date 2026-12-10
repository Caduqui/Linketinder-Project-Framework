import { Component, inject } from '@angular/core';

import { MensagemService } from './mensagem.service';

/**
 * Área de mensagens da tela, com o texto sempre interpolado (RN-09).
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-mensagem',
  template: `
    @if (mensagens.atual(); as mensagem) {
      <p
        class="mensagem"
        [class.mensagem-erro]="mensagem.tipo === 'erro'"
        [class.mensagem-sucesso]="mensagem.tipo === 'sucesso'"
        role="alert"
      >
        {{ mensagem.texto }}
      </p>
    }
  `,
})
export class Mensagem {
  protected readonly mensagens = inject(MensagemService);
}
