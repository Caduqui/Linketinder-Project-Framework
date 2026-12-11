import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { UsuariosApi } from './usuarios-api';
import { candidatoFicticio } from '../../testes/dados-ficticios';
import { CandidatoAnonimo, NovoCandidato } from '../modelos/candidato';
import { NovaEmpresa } from '../modelos/empresa';

describe('UsuariosApi', () => {
  let api: UsuariosApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(UsuariosApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('cadastra candidato com POST /candidatos', () => {
    const { id, competencias, ...dados } = candidatoFicticio();
    const novo: NovoCandidato = { ...dados, senha: 'senha123' };
    api.cadastrarCandidato(novo).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/candidatos');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(novo);
    requisicao.flush(candidatoFicticio());
  });

  it('busca o candidato com GET /candidatos/{id}', () => {
    api.buscarCandidato(7).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/candidatos/7');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(candidatoFicticio());
  });

  it('lista os candidatos já anônimos', () => {
    let recebidos: CandidatoAnonimo[] = [];
    api.listarCandidatosAnonimos().subscribe((candidatos) => (recebidos = candidatos));

    const requisicao = http.expectOne('http://localhost:8081/candidatos');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([candidatoFicticio(1), candidatoFicticio(2)]);

    expect(recebidos.map((candidato) => candidato.id)).toEqual([1, 2]);
    const texto = JSON.stringify(recebidos);
    [
      'Sandubinha',
      'Mirabolante',
      '@example.com',
      '000.000.000-00',
      '2000-01-01',
      'Brasil',
      '00000-000',
    ].forEach((proibido) => expect(texto).not.toContain(proibido));
  });

  it('cadastra empresa com POST /empresas', () => {
    const nova: NovaEmpresa = {
      nome: 'Empresa Fictícia',
      email: 'empresa@example.com',
      cnpj: '00.000.000/0000-00',
      pais: 'Brasil',
      cep: '00000-000',
      descricao: 'Pães',
      senha: 'senha123',
    };
    api.cadastrarEmpresa(nova).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/empresas');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(nova);
    requisicao.flush({ id: 1 });
  });

  it('entra com POST /login', () => {
    api.entrar({ tipo: 'recrutador', email: 'r@example.com', senha: ' com espaço ' }).subscribe();

    const requisicao = http.expectOne('http://localhost:8081/login');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      tipo: 'recrutador',
      email: 'r@example.com',
      senha: ' com espaço ',
    });
    requisicao.flush({ tipo: 'recrutador', id: 2, nome: 'Ana', idEmpresa: 1 });
  });
});
