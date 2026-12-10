import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { separarPorVirgula } from '../regras/competencias-escolhidas';

/**
 * Validadores dos formulários, com os mesmos padrões do ValidadorDeCadastro e do
 * ValidadorDeRecrutador do MS Usuários e do ValidadorDeVaga do MS Vagas. Os textos são validados
 * sem os espaços das pontas, menos a senha. Os validadores de formato e de tamanho deixam o campo
 * vazio para o obrigatório.
 *
 * @author Guilherme Lima Conte
 */

const FORMATO_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const FORMATO_CPF = /^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/;
const FORMATO_CNPJ = /^(?:\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/;
const FORMATO_CEP = /^(?:\d{8}|\d{5}-\d{3})$/;
const FORMATO_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
const DUAS_LETRAS = /^[A-Za-z]{2}$/;

const TAMANHO_MINIMO_SENHA = 6;
const TAMANHO_MAXIMO_SENHA = 50;
const TAMANHO_MAXIMO_COMPETENCIA = 50;

export const obrigatorioAparado: ValidatorFn = (controle) =>
  textoAparado(controle) ? null : { obrigatorio: true };

export function tamanhoMaximoAparado(maximo: number): ValidatorFn {
  return (controle) =>
    textoAparado(controle).length > maximo ? { tamanhoMaximo: { maximo } } : null;
}

export const formatoEmail = validadorDeFormato(FORMATO_EMAIL, 'email');
export const formatoCpf = validadorDeFormato(FORMATO_CPF, 'cpf');
export const formatoCnpj = validadorDeFormato(FORMATO_CNPJ, 'cnpj');
export const formatoCep = validadorDeFormato(FORMATO_CEP, 'cep');
export const exatamenteDuasLetras = validadorDeFormato(DUAS_LETRAS, 'duasLetras');

/** Data `AAAA-MM-DD` que existe no calendário e não passa de hoje (no fuso do navegador). */
export function dataExistenteNaoFutura(hoje: () => Date = () => new Date()): ValidatorFn {
  return (controle) => {
    const texto = textoAparado(controle);
    if (!texto) {
      return null;
    }

    const partes = FORMATO_DATA.exec(texto);
    if (!partes || !existe(Number(partes[1]), Number(partes[2]), Number(partes[3]))) {
      return { dataInexistente: true };
    }

    return texto > comoTexto(hoje()) ? { dataFutura: true } : null;
  };
}

/** Senha de 6 a 50 caracteres, contando os espaços (não é aparada). */
export const tamanhoDaSenha: ValidatorFn = (controle) => {
  const senha = typeof controle.value === 'string' ? controle.value : '';
  if (!senha) {
    return null;
  }

  const foraDoTamanho = senha.length < TAMANHO_MINIMO_SENHA || senha.length > TAMANHO_MAXIMO_SENHA;
  return foraDoTamanho
    ? { tamanhoDaSenha: { minimo: TAMANHO_MINIMO_SENHA, maximo: TAMANHO_MAXIMO_SENHA } }
    : null;
};

/** Competências separadas por vírgula: ao menos uma, cada uma com até 50 caracteres. */
export const competenciasAte50: ValidatorFn = (controle) => {
  const texto = textoAparado(controle);
  if (!texto) {
    return null;
  }

  const competencias = separarPorVirgula(texto);
  if (competencias.length === 0) {
    return { semCompetencia: true };
  }

  return competencias.some((competencia) => competencia.length > TAMANHO_MAXIMO_COMPETENCIA)
    ? { competenciaLonga: { maximo: TAMANHO_MAXIMO_COMPETENCIA } }
    : null;
};

function validadorDeFormato(formato: RegExp, chave: string): ValidatorFn {
  return (controle) => {
    const texto = textoAparado(controle);
    return !texto || formato.test(texto) ? null : ({ [chave]: true } as ValidationErrors);
  };
}

function textoAparado(controle: AbstractControl): string {
  return typeof controle.value === 'string' ? controle.value.trim() : '';
}

function existe(ano: number, mes: number, dia: number): boolean {
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

function comoTexto(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}
