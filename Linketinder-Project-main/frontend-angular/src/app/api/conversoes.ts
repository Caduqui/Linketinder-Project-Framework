import { Candidato, CandidatoAnonimo } from '../modelos/candidato';
import { Vaga, VagaParaCandidato } from '../modelos/vaga';

export function paraCandidatoAnonimo(candidato: Candidato): CandidatoAnonimo {
  return {
    id: candidato.id,
    formacao: candidato.formacao,
    descricao: candidato.descricao,
    competencias: candidato.competencias,
  };
}

export function paraVagaParaCandidato(vaga: Vaga): VagaParaCandidato {
  return {
    id: vaga.id,
    nome: vaga.nome,
    descricao: vaga.descricao,
    estado: vaga.estado,
    cidade: vaga.cidade,
    competencias: vaga.competencias,
  };
}
