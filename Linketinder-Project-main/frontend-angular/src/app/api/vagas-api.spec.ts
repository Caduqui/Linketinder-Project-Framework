import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { VagasApi } from './vagas-api';
import { vagaFicticia } from '../../testes/dados-ficticios';
import { NovaVaga, VagaParaCandidato } from '../modelos/vaga';

describe('VagasApi', () => {
  let api: VagasApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(VagasApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('cadastra vaga com POST /vagas', () => {
    const nova: NovaVaga = {
      nome: 'Dev Angular',
      descricao: 'Frontend',
      estado: 'SP',
      cidade: 'São Paulo',
      idEmpresa: 1,
      competencias: ['Angular'],
    };
    api.cadastrar(nova).subscribe();

    const requisicao = http.expectOne('http://localhost:8083/vagas');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(nova);
    requisicao.flush(vagaFicticia());
  });

  it('lista as vagas para o candidato sem a empresa', () => {
    let recebidas: VagaParaCandidato[] = [];
    api.listarParaCandidato().subscribe((vagas) => (recebidas = vagas));

    const requisicao = http.expectOne('http://localhost:8083/vagas');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([vagaFicticia(3), vagaFicticia(4)]);

    expect(recebidas.map((vaga) => vaga.id)).toEqual([3, 4]);
    expect(JSON.stringify(recebidas)).not.toContain('Empresa Fictícia');
    expect(recebidas.some((vaga) => 'empresa' in vaga)).toBe(false);
  });

  it('lista as vagas da empresa com GET /vagas?idEmpresa={id}', () => {
    api.listarDaEmpresa(1).subscribe();

    const requisicao = http.expectOne('http://localhost:8083/vagas?idEmpresa=1');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([]);
  });
});
