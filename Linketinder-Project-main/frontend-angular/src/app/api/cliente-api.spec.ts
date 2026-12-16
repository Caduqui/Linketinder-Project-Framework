import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Observable } from 'rxjs';

import { ClienteApi } from './cliente-api';
import { ErroApi } from './erro-api';

function capturarErro(requisicao: Observable<unknown>): () => ErroApi | undefined {
  let erroRecebido: ErroApi | undefined;
  requisicao.subscribe({ error: (erro: ErroApi) => (erroRecebido = erro) });
  return () => erroRecebido;
}

describe('ClienteApi', () => {
  let cliente: ClienteApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    cliente = TestBed.inject(ClienteApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('faz GET na URL base do microsserviço indicado', () => {
    let resposta: unknown;
    cliente.get<unknown>('vagas', '/vagas').subscribe((dados) => (resposta = dados));

    const requisicao = http.expectOne('http://localhost:8083/vagas');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([{ id: 1 }]);

    expect(resposta).toEqual([{ id: 1 }]);
  });

  it('envia o corpo do POST como JSON', () => {
    cliente.post('usuarios', '/login', { tipo: 'empresa', email: 'a@example.com' }).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/login');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ tipo: 'empresa', email: 'a@example.com' });
    requisicao.flush({});
  });

  it('completa o DELETE que responde 204 sem corpo', () => {
    let completou = false;
    cliente.delete('usuarios', '/recrutadores/3').subscribe({ complete: () => (completou = true) });

    const requisicao = http.expectOne('http://localhost:8081/recrutadores/3');
    expect(requisicao.request.method).toBe('DELETE');
    requisicao.flush(null, { status: 204, statusText: 'No Content' });

    expect(completou).toBe(true);
  });

  it('traduz a falha de conexão na mensagem do serviço que caiu', () => {
    const erro = capturarErro(cliente.get('vagas', '/vagas'));

    http.expectOne('http://localhost:8083/vagas').error(new ProgressEvent('error'));

    expect(erro()).toBeInstanceOf(ErroApi);
    expect(erro()?.status).toBe(0);
    expect(erro()?.message).toBe(
      'Não foi possível conectar ao serviço de vagas. Verifique se ele está no ar.',
    );
  });

  it('usa a mensagem do campo erro da resposta', () => {
    const erro = capturarErro(cliente.post('usuarios', '/candidatos', {}));

    http
      .expectOne('http://localhost:8081/candidatos')
      .flush({ erro: "O campo 'nome' é obrigatório" }, { status: 400, statusText: 'Bad Request' });

    expect(erro()?.status).toBe(400);
    expect(erro()?.message).toBe("O campo 'nome' é obrigatório");
  });

  it('usa a mensagem genérica quando a resposta de erro não tem o campo erro', () => {
    const semCorpo = capturarErro(cliente.get('curtidas', '/curtidas'));
    http
      .expectOne('http://localhost:8084/curtidas')
      .flush(null, { status: 500, statusText: 'Server Error' });

    const corpoDiferente = capturarErro(cliente.get('competencias', '/competencias'));
    http
      .expectOne('http://localhost:8082/competencias')
      .flush({ mensagem: 'x' }, { status: 502, statusText: 'Bad Gateway' });

    expect(semCorpo()?.message).toBe('Erro inesperado do servidor (HTTP 500)');
    expect(corpoDiferente()?.message).toBe('Erro inesperado do servidor (HTTP 502)');
  });

  it('faz GET em uma URL externa exata', () => {
    let resposta: unknown;
    cliente
      .getExterno<unknown>('https://viacep.com.br/ws/75390596/json/')
      .subscribe((dados) => (resposta = dados));

    const requisicao = http.expectOne('https://viacep.com.br/ws/75390596/json/');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush({ uf: 'GO' });

    expect(resposta).toEqual({ uf: 'GO' });
  });

  it('repassa o erro da URL externa sem traduzir', () => {
    let erroRecebido: unknown;
    cliente
      .getExterno('https://viacep.com.br/ws/75390596/json/')
      .subscribe({ error: (erro: unknown) => (erroRecebido = erro) });

    http.expectOne('https://viacep.com.br/ws/75390596/json/').error(new ProgressEvent('error'));

    expect(erroRecebido).not.toBeInstanceOf(ErroApi);
    expect(erroRecebido).toBeInstanceOf(HttpErrorResponse);
  });
});
