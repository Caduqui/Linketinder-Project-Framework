export const AREAS_DE_RECRUTAMENTO = [
  'TI',
  'RH',
  'Marketing',
  'Segurança da Informação',
  'Vendas',
  'Financeiro',
  'Outros',
] as const;

export type AreaDeRecrutamento = (typeof AREAS_DE_RECRUTAMENTO)[number];

export interface Recrutador {
  id: number;
  nome: string;
  area: AreaDeRecrutamento;
  descricao: string;
  email: string;
  idEmpresa: number;
}

export interface NovoRecrutador {
  nome: string;
  area: AreaDeRecrutamento;
  descricao: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  senha: string;
  idEmpresa: number;
}
