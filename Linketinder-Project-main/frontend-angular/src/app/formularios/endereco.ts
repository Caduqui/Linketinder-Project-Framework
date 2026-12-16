import { FormGroup } from '@angular/forms';

import { campoDeTexto } from './campos';

/**
 *
 * @author Guilherme Lima Conte
 */
export function grupoDeEndereco() {
  return new FormGroup({
    logradouro: campoDeTexto(),
    numero: campoDeTexto(),
    bairro: campoDeTexto(),
    cidade: campoDeTexto(),
    estado: campoDeTexto(),
  });
}

export type GrupoDeEndereco = ReturnType<typeof grupoDeEndereco>;
