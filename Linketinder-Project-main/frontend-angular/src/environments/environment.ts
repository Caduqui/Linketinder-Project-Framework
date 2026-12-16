import { ConfiguracaoDeAmbiente } from './configuracao-de-ambiente';

export const environment: ConfiguracaoDeAmbiente = {
  urls: {
    usuarios: 'http://localhost:8081',
    competencias: 'http://localhost:8082',
    vagas: 'http://localhost:8083',
    curtidas: 'http://localhost:8084',
  },
  nomesDosServicos: {
    usuarios: 'serviço de usuários',
    competencias: 'serviço de competências',
    vagas: 'serviço de vagas',
    curtidas: 'serviço de curtidas',
  },
  urlViaCep: 'https://viacep.com.br/ws',
};
