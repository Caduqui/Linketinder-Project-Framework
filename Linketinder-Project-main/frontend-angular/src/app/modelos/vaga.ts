export interface Vaga {
  id: number;
  nome: string;
  descricao: string;
  estado: string;
  cidade: string;
  empresa: { id: number; nome: string };
  competencias: string[];
}

export type VagaParaCandidato = Omit<Vaga, 'empresa'>;

export interface NovaVaga {
  nome: string;
  descricao: string;
  estado: string;
  cidade: string;
  idEmpresa: number;
  competencias: string[];
}
