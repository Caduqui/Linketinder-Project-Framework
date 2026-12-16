/**
 *
 * @author Guilherme Lima Conte
 */
export interface RespostaViaCep {
  cep?: string;
  logradouro?: string;
  complemento?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean | string;
}

export interface EnderecoDoCep {
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
}

export type ResultadoDeCep =
  | { situacao: 'encontrado'; endereco: EnderecoDoCep }
  | { situacao: 'naoEncontrado' }
  | { situacao: 'indisponivel' };
