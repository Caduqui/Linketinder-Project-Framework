export interface Empresa {
  id: number;
  nome: string;
  email: string;
  cnpj: string;
  pais: string;
  cep: string;
  descricao: string;
}

export type NovaEmpresa = Omit<Empresa, 'id'> & { senha: string };
