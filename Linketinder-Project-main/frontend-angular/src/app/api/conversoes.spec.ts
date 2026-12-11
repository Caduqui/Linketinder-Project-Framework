import { paraCandidatoAnonimo, paraVagaParaCandidato } from './conversoes';
import { candidatoFicticio, vagaFicticia } from '../../testes/dados-ficticios';

describe('conversões anônimas', () => {
  it('reduz o candidato a id, formação, descrição e competências', () => {
    const anonimo = paraCandidatoAnonimo(candidatoFicticio(7));

    expect(Object.keys(anonimo).sort()).toEqual(['competencias', 'descricao', 'formacao', 'id']);
    expect(anonimo).toEqual({
      id: 7,
      formacao: 'Ciência da Computação',
      descricao: 'Gosta de pão de queijo',
      competencias: ['Java', 'Angular'],
    });
  });

  it('não leva nenhum campo além dos permitidos, mesmo que a API devolva mais', () => {
    const comCampoExtra = { ...candidatoFicticio(), senha: 'segredo1' } as never;

    expect(JSON.stringify(paraCandidatoAnonimo(comCampoExtra))).not.toContain('segredo1');
  });

  it('tira a empresa da vaga', () => {
    const vaga = paraVagaParaCandidato(vagaFicticia(3));

    expect('empresa' in vaga).toBe(false);
    expect(vaga).toEqual({
      id: 3,
      nome: 'Dev Angular',
      descricao: 'Frontend',
      estado: 'SP',
      cidade: 'São Paulo',
      competencias: ['Angular'],
    });
  });
});
