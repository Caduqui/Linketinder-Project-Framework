import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FormControl } from '@angular/forms';

import { BuscaDeEnderecoPorCep } from './busca-de-endereco-por-cep';
import { campoDeTexto } from './campos';
import { GrupoDeEndereco, grupoDeEndereco } from './endereco';
import { respostaViaCepFicticia } from '../../testes/dados-ficticios';

const URL_DO_CEP = 'https://viacep.com.br/ws/75390596/json/';
const URL_DO_CEP_INEXISTENTE = 'https://viacep.com.br/ws/99999999/json/';

describe('BuscaDeEnderecoPorCep', () => {
  let busca: BuscaDeEnderecoPorCep;
  let http: HttpTestingController;
  let cep: FormControl<string>;
  let pais: FormControl<string>;
  let endereco: GrupoDeEndereco;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), BuscaDeEnderecoPorCep],
    });
    busca = TestBed.inject(BuscaDeEnderecoPorCep);
    http = TestBed.inject(HttpTestingController);
    cep = campoDeTexto();
    pais = campoDeTexto();
    endereco = grupoDeEndereco();
    busca.ligar(cep, pais, endereco);
  });

  afterEach(() => http.verify());

  function encontrar(digitado = '75390-596'): void {
    cep.setValue(digitado);
    http.expectOne(URL_DO_CEP).flush(respostaViaCepFicticia());
  }

  it('não consulta o ViaCEP com o formato inválido e não bloqueia por conta própria', () => {
    cep.setValue('69921-00a');

    http.expectNone(() => true);
    expect(busca.situacao()).toBe('ocioso');
    expect(busca.mensagem()).toBeNull();
    expect(busca.bloqueiaEnvio()).toBe(false);
  });

  it('bloqueia o envio e avisa enquanto busca', () => {
    cep.setValue('75390-596');

    expect(busca.situacao()).toBe('buscando');
    expect(busca.mensagem()).toBe('Buscando endereço...');
    expect(busca.bloqueiaEnvio()).toBe(true);

    http.expectOne(URL_DO_CEP).flush(respostaViaCepFicticia());
  });

  it('preenche o endereço e o país vazio quando o CEP é encontrado', () => {
    encontrar();

    expect(endereco.getRawValue()).toEqual({
      logradouro: 'Rua 1 A',
      numero: '',
      bairro: 'Conjunto Sol Dourado',
      cidade: 'Trindade',
      estado: 'GO',
    });
    expect(pais.value).toBe('Brasil');
    expect(busca.situacao()).toBe('encontrado');
    expect(busca.mensagem()).toBeNull();
    expect(busca.bloqueiaEnvio()).toBe(false);
  });

  it('aceita o CEP só com os dígitos e com espaços nas pontas', () => {
    encontrar(' 75390596 ');

    expect(endereco.controls.cidade.value).toBe('Trindade');
  });

  it('não troca o país já preenchido', () => {
    pais.setValue('Portugal');

    encontrar();

    expect(pais.value).toBe('Portugal');
  });

  it('substitui o endereço anterior e mantém o número', () => {
    endereco.setValue({
      logradouro: 'Rua digitada',
      numero: '10',
      bairro: 'Bairro digitado',
      cidade: 'Cidade digitada',
      estado: 'XX',
    });

    encontrar();

    expect(endereco.getRawValue()).toEqual({
      logradouro: 'Rua 1 A',
      numero: '10',
      bairro: 'Conjunto Sol Dourado',
      cidade: 'Trindade',
      estado: 'GO',
    });
  });

  it('limpa o endereço e bloqueia o envio quando o CEP não existe', () => {
    encontrar();

    cep.setValue('99999-999');
    http.expectOne(URL_DO_CEP_INEXISTENTE).flush({ erro: 'true' });

    expect(endereco.getRawValue()).toEqual({
      logradouro: '',
      numero: '',
      bairro: '',
      cidade: '',
      estado: '',
    });
    expect(busca.situacao()).toBe('naoEncontrado');
    expect(busca.mensagem()).toBe('CEP não encontrado. Confira o número digitado.');
    expect(busca.bloqueiaEnvio()).toBe(true);
  });

  it('avisa e libera o envio quando o ViaCEP está fora do ar', () => {
    cep.setValue('75390-596');
    http.expectOne(URL_DO_CEP).error(new ProgressEvent('error'));

    expect(busca.situacao()).toBe('indisponivel');
    expect(busca.mensagem()).toBe(
      'Não foi possível consultar o CEP agora. Preencha o endereço manualmente.',
    );
    expect(busca.bloqueiaEnvio()).toBe(false);
  });

  it('descarta a consulta anterior quando o CEP muda no meio dela', () => {
    cep.setValue('99999-999');
    const primeira = http.expectOne(URL_DO_CEP_INEXISTENTE);

    cep.setValue('75390-596');
    http.expectOne(URL_DO_CEP).flush(respostaViaCepFicticia());

    expect(primeira.cancelled).toBe(true);
    expect(endereco.controls.cidade.value).toBe('Trindade');
    expect(busca.situacao()).toBe('encontrado');
  });

  it('volta ao estado inicial quando o CEP deixa de ter formato válido', () => {
    cep.setValue('99999-999');
    http.expectOne(URL_DO_CEP_INEXISTENTE).flush({ erro: true });

    cep.setValue('99999-99a');

    expect(busca.situacao()).toBe('ocioso');
    expect(busca.mensagem()).toBeNull();
    expect(busca.bloqueiaEnvio()).toBe(false);
  });

  it('não repete o CEP digitado em nenhuma mensagem', () => {
    const mensagens: (string | null)[] = [];

    cep.setValue('99999-999');
    mensagens.push(busca.mensagem());
    http.expectOne(URL_DO_CEP_INEXISTENTE).flush({ erro: true });
    mensagens.push(busca.mensagem());
    cep.setValue('75390-596');
    http.expectOne(URL_DO_CEP).error(new ProgressEvent('error'));
    mensagens.push(busca.mensagem());

    expect(mensagens.every((mensagem) => mensagem !== null)).toBe(true);
    for (const mensagem of mensagens) {
      expect(mensagem).not.toMatch(/\d{5}/);
    }
  });
});
