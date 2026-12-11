import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { RecrutadoresApi } from './recrutadores-api';
import { NovoRecrutador } from '../modelos/recrutador';

describe('RecrutadoresApi', () => {
  let api: RecrutadoresApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(RecrutadoresApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('cadastra recrutador com POST /recrutadores', () => {
    const novo: NovoRecrutador = {
      nome: 'Ana',
      area: 'TI',
      descricao: '',
      email: 'ana@example.com',
      cpf: '00000000000',
      dataNascimento: '1990-01-01',
      senha: 'senha123',
      idEmpresa: 1,
    };
    api.cadastrar(novo).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/recrutadores');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(novo);
    requisicao.flush({ id: 2 });
  });

  it('lista os recrutadores da empresa', () => {
    api.listarDaEmpresa(1).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/recrutadores?idEmpresa=1');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([]);
  });

  it('exclui recrutador com DELETE /recrutadores/{id}', () => {
    api.excluir(2).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/recrutadores/2');
    expect(requisicao.request.method).toBe('DELETE');
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('lista, atribui e remove vagas do recrutador', () => {
    api.listarVagas(2).subscribe();
    const listar = http.expectOne('http://localhost:8081/recrutadores/2/vagas');
    expect(listar.request.method).toBe('GET');
    listar.flush([]);

    api.atribuirVaga(2, 5).subscribe();
    const atribuir = http.expectOne('http://localhost:8081/recrutadores/2/vagas');
    expect(atribuir.request.method).toBe('POST');
    expect(atribuir.request.body).toEqual({ idVaga: 5 });
    atribuir.flush([]);

    api.removerVaga(2, 5).subscribe();
    const remover = http.expectOne('http://localhost:8081/recrutadores/2/vagas/5');
    expect(remover.request.method).toBe('DELETE');
    remover.flush(null, { status: 204, statusText: 'No Content' });
  });
});
