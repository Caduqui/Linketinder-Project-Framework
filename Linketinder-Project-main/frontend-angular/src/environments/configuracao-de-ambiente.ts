export type Microsservico = 'usuarios' | 'competencias' | 'vagas' | 'curtidas';

export interface ConfiguracaoDeAmbiente {
  urls: Record<Microsservico, string>;
  nomesDosServicos: Record<Microsservico, string>;
  urlViaCep: string;
}
