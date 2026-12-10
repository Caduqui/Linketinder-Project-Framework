import { contarCandidatosPorCompetencia } from './contagem-de-competencias';

describe('contarCandidatosPorCompetencia', () => {
  it('junta as grafias e ordena por quantidade e depois alfabeticamente (CA-07)', () => {
    const candidatos = [
      { competencias: ['Java', 'Python'] },
      { competencias: ['java ', 'Groovy'] },
      { competencias: [] },
    ];

    expect(contarCandidatosPorCompetencia(candidatos)).toEqual([
      { competencia: 'Java', quantidade: 2 },
      { competencia: 'Groovy', quantidade: 1 },
      { competencia: 'Python', quantidade: 1 },
    ]);
  });

  it('usa a primeira grafia encontrada como rótulo, sem os espaços', () => {
    const candidatos = [{ competencias: ['  sql '] }, { competencias: ['SQL'] }];

    expect(contarCandidatosPorCompetencia(candidatos)).toEqual([
      { competencia: 'sql', quantidade: 2 },
    ]);
  });

  it('conta cada candidato uma vez por competência', () => {
    const candidatos = [{ competencias: ['Java', 'JAVA'] }];

    expect(contarCandidatosPorCompetencia(candidatos)).toEqual([
      { competencia: 'Java', quantidade: 1 },
    ]);
  });

  it('ignora competências vazias', () => {
    expect(contarCandidatosPorCompetencia([{ competencias: ['  ', ''] }])).toEqual([]);
  });

  it('devolve lista vazia sem candidatos', () => {
    expect(contarCandidatosPorCompetencia([])).toEqual([]);
  });
});
