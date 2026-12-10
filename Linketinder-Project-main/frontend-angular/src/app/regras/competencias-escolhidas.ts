/**
 * Junção das competências marcadas no catálogo com as digitadas pelo candidato (RN-13).
 *
 * @author Guilherme Lima Conte
 */

/** Separa o texto por vírgula, apara cada item e descarta os vazios. */
export function separarPorVirgula(texto: string): string[] {
  return texto
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Junta as marcadas com as digitadas, troca o nome pelo do catálogo quando coincidem ignorando a
 * caixa e tira as repetidas, mantendo a primeira ocorrência.
 */
export function juntarCompetenciasEscolhidas(
  marcadas: readonly string[],
  digitadas: string,
  catalogo: readonly string[],
): string[] {
  const nomeNoCatalogo = new Map(catalogo.map((nome) => [nome.trim().toLowerCase(), nome.trim()]));
  const escolhidas = new Map<string, string>();

  [...marcadas.map((nome) => nome.trim()), ...separarPorVirgula(digitadas)]
    .filter((nome) => nome.length > 0)
    .forEach((nome) => {
      const chave = nome.toLowerCase();
      if (!escolhidas.has(chave)) {
        escolhidas.set(chave, nomeNoCatalogo.get(chave) ?? nome);
      }
    });

  return [...escolhidas.values()];
}
