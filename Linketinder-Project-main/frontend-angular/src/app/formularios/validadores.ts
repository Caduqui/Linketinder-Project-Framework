import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { separarPorVirgula } from '../regras/competencias-escolhidas';

/**
 *
 * @author Guilherme Lima Conte
 */

const FORMATO_EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const FORMATO_NOME_DE_PESSOA = /^\p{L}+(?:[ '-]\p{L}+)*$/u;
const FORMATO_NOME_DE_EMPRESA = /^[\p{L}\d][\p{L}\d &.,-]*$/u;
const FORMATO_LUGAR = /^\p{L}+\.?(?:[ '-]\p{L}+\.?)*$/u;
const FORMATO_UF =
  /^(?:AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/i;
const FORMATO_TELEFONE = /^(?:\([1-9]{2}\) ?|[1-9]{2} ?)(?:9\d{4}|[2-5]\d{3})-?\d{4}$/;
const FORMATO_LINKEDIN = /^(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9-]{3,100}\/?$/;
const FORMATO_COMPETENCIA = /^(?=.*[\p{L}\d])[\p{L}\d +#./-]+$/u;
const FORMATO_CPF = /^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/;
const FORMATO_CNPJ = /^(?:\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/;
export const FORMATO_CEP = /^(?:\d{8}|\d{5}-\d{3})$/;
const FORMATO_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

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
export const formatoNomeDePessoa = validadorDeFormato(FORMATO_NOME_DE_PESSOA, 'nomeDePessoa');
export const formatoNomeDeEmpresa = validadorDeFormato(FORMATO_NOME_DE_EMPRESA, 'nomeDeEmpresa');
export const formatoLugar = validadorDeFormato(FORMATO_LUGAR, 'lugar');
export const formatoUf = validadorDeFormato(FORMATO_UF, 'uf');
export const formatoTelefone = validadorDeFormato(FORMATO_TELEFONE, 'telefone');
export const formatoLinkedin = validadorDeFormato(FORMATO_LINKEDIN, 'linkedin');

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

export const competenciasValidas: ValidatorFn = (controle) => {
  const texto = textoAparado(controle);
  if (!texto) {
    return null;
  }

  const competencias = separarPorVirgula(texto);
  if (competencias.length === 0) {
    return { semCompetencia: true };
  }

  if (competencias.some((competencia) => competencia.length > TAMANHO_MAXIMO_COMPETENCIA)) {
    return { competenciaLonga: { maximo: TAMANHO_MAXIMO_COMPETENCIA } };
  }

  return competencias.every((competencia) => FORMATO_COMPETENCIA.test(competencia))
    ? null
    : { competenciaInvalida: true };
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
