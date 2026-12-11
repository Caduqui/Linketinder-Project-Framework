import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { CompetenciasApi } from './competencias-api';
import { candidatoFicticio } from '../../testes/dados-ficticios';

describe('CompetenciasApi', () => {
  let api: CompetenciasApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(CompetenciasApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista o catálogo com GET /competencias', () => {
    api.listar().subscribe();

    const requisicao = http.expectOne('http://localhost:8082/competencias');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush([{ id: 1, nome: 'Java' }]);
  });

  it('insere competências com POST /competencias e descarta o perfil devolvido', () => {
    const emitidos: unknown[] = [];
    api.inserir(7, ['Java', 'Docker']).subscribe((valor) => emitidos.push(valor));

    const requisicao = http.expectOne('http://localhost:8082/competencias');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ idCandidato: 7, competencias: ['Java', 'Docker'] });
    requisicao.flush(candidatoFicticio(7), { status: 201, statusText: 'Created' });

    expect(emitidos).toEqual([undefined]);
  });
});
