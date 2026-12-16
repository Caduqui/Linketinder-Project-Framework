import { ConfiguracaoDeAmbiente } from './configuracao-de-ambiente';

const URL_NUCLEO = 'http://localhost:8086';

export const environment: ConfiguracaoDeAmbiente = {
  urls: {
    usuarios: URL_NUCLEO,
    competencias: 'http://localhost:8087',
    vagas: URL_NUCLEO,
    curtidas: URL_NUCLEO,
  },
  nomesDosServicos: {
    usuarios: 'serviço núcleo',
    competencias: 'serviço de competências',
    vagas: 'serviço núcleo',
    curtidas: 'serviço núcleo',
  },
  urlViaCep: 'https://viacep.com.br/ws',
};
