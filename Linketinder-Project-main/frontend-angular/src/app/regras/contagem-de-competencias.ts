/**
 * Dados do gráfico de candidatos por competência do perfil da empresa (RN-17, P-04). Recebe só as
 * competências de cada candidato e devolve só nomes de competência e números.
 *
 * @author Guilherme Lima Conte
 */

export interface CandidatosPorCompetencia {
  competencia: string;
  quantidade: number;
}

/**
 * Conta quantos candidatos têm cada competência. Grafias que coincidem ignorando a caixa e os
 * espaços contam juntas, com o rótulo da primeira encontrada. Ordem: quantidade decrescente e,
 * no empate, alfabética.
 */
export function contarCandidatosPorCompetencia(
  candidatos: readonly { competencias: readonly string[] }[],
): CandidatosPorCompetencia[] {
  const contagem = new Map<string, CandidatosPorCompetencia>();

  candidatos.forEach(({ competencias }) => {
    const doCandidato = new Set<string>();

    competencias
      .map((nome) => nome.trim())
      .filter((nome) => nome.length > 0)
      .forEach((nome) => {
        const chave = nome.toLowerCase();
        if (doCandidato.has(chave)) {
          return;
        }
        doCandidato.add(chave);

        const atual = contagem.get(chave);
        if (atual) {
          atual.quantidade++;
        } else {
          contagem.set(chave, { competencia: nome, quantidade: 1 });
        }
      });
  });

  return [...contagem.values()].sort(
    (primeira, segunda) =>
      segunda.quantidade - primeira.quantidade ||
      primeira.competencia.localeCompare(segunda.competencia, 'pt-BR', { sensitivity: 'base' }),
  );
}
