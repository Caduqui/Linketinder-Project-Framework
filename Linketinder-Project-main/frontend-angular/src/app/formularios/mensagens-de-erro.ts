import { ValidationErrors } from '@angular/forms';

/**
 * Mensagem do primeiro erro de um campo. Cita o campo e nunca o valor digitado: os textos só
 * usam o nome do campo e os limites fixos dos validadores.
 *
 * @author Guilherme Lima Conte
 */

type GeradorDeMensagem = (campo: string, detalhe: unknown) => string;

const MENSAGENS: readonly [string, GeradorDeMensagem][] = [
  ['obrigatorio', (campo) => `O campo ${campo} é obrigatório.`],
  ['required', (campo) => `O campo ${campo} é obrigatório.`],
  [
    'tamanhoMaximo',
    (campo, detalhe) => `O campo ${campo} deve ter no máximo ${maximoDe(detalhe)} caracteres.`,
  ],
  ['email', (campo) => `O campo ${campo} deve ser um e-mail válido, como nome@example.com.`],
  [
    'cpf',
    (campo) => `O campo ${campo} deve ter 11 dígitos, só os dígitos ou no formato 000.000.000-00.`,
  ],
  [
    'cnpj',
    (campo) =>
      `O campo ${campo} deve ter 14 dígitos, só os dígitos ou no formato 00.000.000/0000-00.`,
  ],
  ['cep', (campo) => `O campo ${campo} deve ter 8 dígitos, só os dígitos ou no formato 00000-000.`],
  ['dataInexistente', (campo) => `O campo ${campo} deve ser uma data existente.`],
  ['dataFutura', (campo) => `O campo ${campo} não pode ser uma data futura.`],
  ['tamanhoDaSenha', (campo) => `O campo ${campo} deve ter de 6 a 50 caracteres.`],
  ['duasLetras', (campo) => `O campo ${campo} deve ter exatamente 2 letras, como SP.`],
  ['semCompetencia', (campo) => `Informe ao menos uma competência no campo ${campo}.`],
  [
    'competenciaLonga',
    (campo, detalhe) =>
      `Cada item do campo ${campo} deve ter no máximo ${maximoDe(detalhe)} caracteres.`,
  ],
];

export function mensagemDeErro(campo: string, erros: ValidationErrors | null): string | null {
  if (!erros || Object.keys(erros).length === 0) {
    return null;
  }

  const conhecido = MENSAGENS.find(([chave]) => chave in erros);
  return conhecido ? conhecido[1](campo, erros[conhecido[0]]) : `O campo ${campo} é inválido.`;
}

/** Só aceita o limite como número, para que nenhum texto vindo do erro entre na mensagem. */
function maximoDe(detalhe: unknown): number | string {
  const maximo = (detalhe as { maximo?: unknown } | null)?.maximo;
  return typeof maximo === 'number' ? maximo : 'o limite de';
}
