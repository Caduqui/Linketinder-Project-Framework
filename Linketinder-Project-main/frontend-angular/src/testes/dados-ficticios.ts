import { Candidato } from '../app/modelos/candidato';
import { RespostaViaCep } from '../app/modelos/endereco';
import { Vaga } from '../app/modelos/vaga';

export function candidatoFicticio(id = 7): Candidato {
  return {
    id,
    nome: 'Sandubinha',
    sobrenome: 'Mirabolante',
    dataNascimento: '2000-01-01',
    email: `candidato${id}@example.com`,
    cpf: '000.000.000-00',
    pais: 'Brasil',
    cep: '00000-000',
    descricao: 'Gosta de pão de queijo',
    formacao: 'Ciência da Computação',
    competencias: ['Java', 'Angular'],
  };
}

export function vagaFicticia(id = 3): Vaga {
  return {
    id,
    nome: 'Dev Angular',
    descricao: 'Frontend',
    estado: 'SP',
    cidade: 'São Paulo',
    empresa: { id: 1, nome: 'Empresa Fictícia' },
    competencias: ['Angular'],
  };
}

export function respostaViaCepFicticia(): RespostaViaCep {
  return {
    cep: '75390-596',
    logradouro: 'Rua 1 A',
    complemento: '',
    bairro: 'Conjunto Sol Dourado',
    localidade: 'Trindade',
    uf: 'GO',
  };
}
