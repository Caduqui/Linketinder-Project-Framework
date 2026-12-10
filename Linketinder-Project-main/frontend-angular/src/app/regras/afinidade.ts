/**
 * Índice de afinidade entre candidato e vaga e as ordenações das filas e da lista do perfil.
 *
 * @author Guilherme Lima Conte
 */

export interface ComAfinidade<T> {
  item: T;
  afinidade: number;
}

/** Competências em comum ÷ competências da vaga, em porcentagem arredondada (RN-21). */
export function calcularAfinidade(
  competenciasDoCandidato: readonly string[],
  competenciasDaVaga: readonly string[],
): number {
  if (competenciasDaVaga.length === 0) {
    return 0;
  }

  const doCandidato = competenciasDoCandidato.map(normalizar);
  const emComum = competenciasDaVaga.map(normalizar).filter((nome) => doCandidato.includes(nome));

  return Math.round((emComum.length / competenciasDaVaga.length) * 100);
}

/** Ordem decrescente de afinidade, com empate desfeito por sorteio (filas, RN-15 e RN-19). */
export function ordenarPorAfinidade<T>(
  itens: readonly T[],
  afinidadeDe: (item: T) => number,
  sortear: () => number = Math.random,
): ComAfinidade<T>[] {
  return embaralhar(comAfinidade(itens, afinidadeDe), sortear).sort(porAfinidadeDecrescente);
}

/** Ordem decrescente de afinidade, com empate desfeito pelo id crescente (lista do perfil, P-03). */
export function ordenarPorAfinidadeEId<T extends { id: number }>(
  itens: readonly T[],
  afinidadeDe: (item: T) => number,
): ComAfinidade<T>[] {
  return comAfinidade(itens, afinidadeDe).sort(
    (primeiro, segundo) =>
      porAfinidadeDecrescente(primeiro, segundo) || primeiro.item.id - segundo.item.id,
  );
}

function normalizar(competencia: string): string {
  return competencia.trim().toLowerCase();
}

function comAfinidade<T>(itens: readonly T[], afinidadeDe: (item: T) => number): ComAfinidade<T>[] {
  return itens.map((item) => ({ item, afinidade: afinidadeDe(item) }));
}

function porAfinidadeDecrescente<T>(primeiro: ComAfinidade<T>, segundo: ComAfinidade<T>): number {
  return segundo.afinidade - primeiro.afinidade;
}

function embaralhar<T>(itens: T[], sortear: () => number): T[] {
  const copia = [...itens];

  for (let i = copia.length - 1; i > 0; i--) {
    const sorteado = Math.floor(sortear() * (i + 1));
    [copia[i], copia[sorteado]] = [copia[sorteado], copia[i]];
  }

  return copia;
}
