export interface Candidato {
  id: number;
  nome: string;
  sobrenome: string;
  dataNascimento: string;
  email: string;
  cpf: string;
  pais: string;
  cep: string;
  descricao: string;
  formacao: string;
  competencias: string[];
}

export type NovoCandidato = Omit<Candidato, 'id' | 'competencias'> & { senha: string };

export type CandidatoAnonimo = Pick<Candidato, 'id' | 'formacao' | 'descricao' | 'competencias'>;
