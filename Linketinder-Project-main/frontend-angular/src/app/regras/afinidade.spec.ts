import { calcularAfinidade, ordenarPorAfinidade, ordenarPorAfinidadeEId } from './afinidade';

describe('calcularAfinidade', () => {
  it('conta as competências da vaga que o candidato tem, ignorando a caixa', () => {
    expect(calcularAfinidade(['java'], ['Java', 'SQL'])).toBe(50);
  });

  it('dá 0 para vaga sem competências', () => {
    expect(calcularAfinidade(['Java'], [])).toBe(0);
  });

  it('ignora os espaços das pontas', () => {
    expect(calcularAfinidade(['  Java '], [' java', 'Docker  '])).toBe(50);
  });

  it('arredonda a porcentagem', () => {
    expect(calcularAfinidade(['Java'], ['Java', 'SQL', 'Docker'])).toBe(33);
    expect(calcularAfinidade(['Java', 'SQL'], ['Java', 'SQL', 'Docker'])).toBe(67);
  });

  it('dá 100 quando o candidato tem todas', () => {
    expect(calcularAfinidade(['Docker', 'Java', 'SQL'], ['java', 'sql'])).toBe(100);
  });
});

describe('ordenarPorAfinidade', () => {
  const itens = [
    { nome: 'a', afinidade: 10 },
    { nome: 'b', afinidade: 90 },
    { nome: 'c', afinidade: 50 },
    { nome: 'd', afinidade: 90 },
    { nome: 'e', afinidade: 0 },
  ];

  it('devolve os mesmos itens em ordem decrescente de afinidade', () => {
    const ordenados = ordenarPorAfinidade(itens, (item) => item.afinidade);

    expect(ordenados.map((ordenado) => ordenado.afinidade)).toEqual([90, 90, 50, 10, 0]);
    expect(ordenados.map((ordenado) => ordenado.item.nome).sort()).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
    ]);
  });

  it('desfaz o empate pelo sorteio', () => {
    const empatados = [
      { nome: 'x', afinidade: 50 },
      { nome: 'y', afinidade: 50 },
    ];

    const comSorteioZero = ordenarPorAfinidade(
      empatados,
      (item) => item.afinidade,
      () => 0,
    );
    const comSorteioQuaseUm = ordenarPorAfinidade(
      empatados,
      (item) => item.afinidade,
      () => 0.99,
    );

    expect(comSorteioZero.map((ordenado) => ordenado.item.nome)).toEqual(['y', 'x']);
    expect(comSorteioQuaseUm.map((ordenado) => ordenado.item.nome)).toEqual(['x', 'y']);
  });

  it('não altera a lista recebida', () => {
    const copia = structuredClone(itens);

    ordenarPorAfinidade(itens, (item) => item.afinidade);

    expect(itens).toEqual(copia);
  });
});

describe('ordenarPorAfinidadeEId', () => {
  it('ordena por afinidade decrescente e desempata pelo id crescente', () => {
    const vagas = [
      { id: 4, afinidade: 50 },
      { id: 2, afinidade: 100 },
      { id: 3, afinidade: 50 },
      { id: 1, afinidade: 0 },
      { id: 5, afinidade: 100 },
    ];

    const ordenadas = ordenarPorAfinidadeEId(vagas, (vaga) => vaga.afinidade);

    expect(ordenadas.map((ordenada) => ordenada.item.id)).toEqual([2, 5, 3, 4, 1]);
    expect(ordenadas.map((ordenada) => ordenada.afinidade)).toEqual([100, 100, 50, 50, 0]);
  });
});
