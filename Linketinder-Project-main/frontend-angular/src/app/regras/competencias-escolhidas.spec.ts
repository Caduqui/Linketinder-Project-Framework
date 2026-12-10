import { juntarCompetenciasEscolhidas, separarPorVirgula } from './competencias-escolhidas';

describe('separarPorVirgula', () => {
  it('apara cada item e descarta os vazios', () => {
    expect(separarPorVirgula(' java , Docker,, ')).toEqual(['java', 'Docker']);
  });

  it('devolve lista vazia para texto vazio', () => {
    expect(separarPorVirgula('   ')).toEqual([]);
  });
});

describe('juntarCompetenciasEscolhidas', () => {
  const catalogo = ['Java', 'Docker'];

  it('junta marcadas e digitadas, com o nome do catálogo e sem repetidas', () => {
    expect(juntarCompetenciasEscolhidas(['Java'], ' java , Docker,, ', catalogo)).toEqual([
      'Java',
      'Docker',
    ]);
  });

  it('troca a grafia digitada pela do catálogo', () => {
    expect(juntarCompetenciasEscolhidas([], 'DOCKER', catalogo)).toEqual(['Docker']);
  });

  it('mantém competência nova com a primeira grafia digitada', () => {
    expect(juntarCompetenciasEscolhidas([], 'Kotlin, kotlin , KOTLIN', catalogo)).toEqual([
      'Kotlin',
    ]);
  });

  it('devolve lista vazia quando nada foi marcado nem digitado', () => {
    expect(juntarCompetenciasEscolhidas([], '  , ', catalogo)).toEqual([]);
  });
});
