import { FormGroup } from '@angular/forms';

import { campoDeTexto } from './campos';
import { formatoLinkedin, formatoTelefone } from './validadores';

/**
 *
 * @author Guilherme Lima Conte
 */
export function grupoDeContato() {
  return new FormGroup({
    telefone: campoDeTexto(formatoTelefone),
    linkedin: campoDeTexto(formatoLinkedin),
  });
}
