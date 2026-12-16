import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { CepApi } from './cep-api';
import { ResultadoDeCep } from '../modelos/endereco';
import { respostaViaCepFicticia } from '../../testes/dados-ficticios';

const URL_DO_CEP = 'https://viacep.com.br/ws/75390596/json/';

describe('CepApi', () => {
  let api: CepApi;
  let http: HttpTestingController;
  let resultado: ResultadoDeCep | undefined;
  let falhou: boolean;

  function buscar(digitos = '75390596'): void {
    resultado = undefined;
    falhou = false;
    api.buscar(digitos).subscribe({
      next: (valor) => (resultado = valor),
      error: () => (falhou = true),
    });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(CepApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  it('consulta o ViaCEP só com os dígitos do CEP, sem corpo', () => {
    buscar();

    const requisicao = http.expectOne(URL_DO_CEP);
    expect(requisicao.request.method).toBe('GET');
    expect(requisicao.request.body).toBeNull();
    expect(requisicao.request.headers.keys()).toEqual([]);
    requisicao.flush(respostaViaCepFicticia());
  });

  it('devolve o endereço do CEP encontrado', () => {
    buscar();
    http.expectOne(URL_DO_CEP).flush(respostaViaCepFicticia());

    expect(resultado).toEqual({
      situacao: 'encontrado',
      endereco: {
        logradouro: 'Rua 1 A',
        bairro: 'Conjunto Sol Dourado',
        cidade: 'Trindade',
        estado: 'GO',
      },
    });
  });

  it('devolve naoEncontrado quando o ViaCEP responde erro', () => {
    buscar('99999999');
    http.expectOne('https://viacep.com.br/ws/99999999/json/').flush({ erro: 'true' });

    expect(resultado).toEqual({ situacao: 'naoEncontrado' });
  });

  it('devolve indisponivel na falha de rede, sem propagar o erro', () => {
    buscar();
    http.expectOne(URL_DO_CEP).error(new ProgressEvent('error'));

    expect(resultado).toEqual({ situacao: 'indisponivel' });
    expect(falhou).toBe(false);
  });

  it.each([
    [500, 'Server Error'],
    [400, 'Bad Request'],
  ])('devolve indisponivel quando o ViaCEP responde %i', (status, statusText) => {
    buscar();
    http.expectOne(URL_DO_CEP).flush('<html></html>', { status, statusText });

    expect(resultado).toEqual({ situacao: 'indisponivel' });
    expect(falhou).toBe(false);
  });

  it('devolve indisponivel quando o corpo não é um objeto', () => {
    buscar();
    http.expectOne(URL_DO_CEP).flush(null);

    expect(resultado).toEqual({ situacao: 'indisponivel' });
  });

  it('desiste depois de 5 segundos sem resposta', () => {
    vi.useFakeTimers();
    buscar();
    const requisicao = http.expectOne(URL_DO_CEP);

    vi.advanceTimersByTime(4999);
    expect(resultado).toBeUndefined();

    vi.advanceTimersByTime(1);
    expect(resultado).toEqual({ situacao: 'indisponivel' });
    expect(requisicao.cancelled).toBe(true);
  });
});
