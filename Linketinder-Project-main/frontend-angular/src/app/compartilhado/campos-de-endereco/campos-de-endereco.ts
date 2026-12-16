import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { GrupoDeEndereco } from '../../formularios/endereco';
import { SituacaoDaBusca } from '../../formularios/busca-de-endereco-por-cep';

/**
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-campos-de-endereco',
  imports: [ReactiveFormsModule],
  templateUrl: './campos-de-endereco.html',
  host: { style: 'display: contents' },
})
export class CamposDeEndereco {
  readonly grupo = input.required<GrupoDeEndereco>();
  readonly prefixo = input.required<string>();
  readonly situacao = input.required<SituacaoDaBusca>();
  readonly mensagem = input<string | null>(null);
}
