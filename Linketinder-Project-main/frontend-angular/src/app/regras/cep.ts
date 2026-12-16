import { FORMATO_CEP } from '../formularios/validadores';

/**
 *
 * @author Guilherme Lima Conte
 */
export function digitosDoCep(texto: string): string | null {
  const cep = texto.trim();
  return FORMATO_CEP.test(cep) ? cep.replace('-', '') : null;
}
