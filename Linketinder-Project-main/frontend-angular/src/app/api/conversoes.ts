import { Candidato, CandidatoAnonimo } from '../modelos/candidato';
import { RespostaViaCep, ResultadoDeCep } from '../modelos/endereco';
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

export function paraResultadoDeCep(resposta: RespostaViaCep): ResultadoDeCep {
  if (resposta.erro === true || resposta.erro === 'true') {
    return { situacao: 'naoEncontrado' };
  }

  return {
    situacao: 'encontrado',
    endereco: {
      logradouro: resposta.logradouro ?? '',
      bairro: resposta.bairro ?? '',
      cidade: resposta.localidade ?? '',
      estado: resposta.uf ?? '',
    },
  };
}
