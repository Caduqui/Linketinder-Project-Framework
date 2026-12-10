import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { CurtidasApi } from './curtidas-api';
import { ResultadoDaCurtida } from '../modelos/curtida';

describe('CurtidasApi', () => {
  let api: CurtidasApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(CurtidasApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function conferirCurtida(corpoEsperado: object): void {
    const requisicao = http.expectOne('http://localhost:8084/curtidas');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(corpoEsperado);
    requisicao.flush({ match: true }, { status: 201, statusText: 'Created' });
  }

  it('candidato curte vaga', () => {
    let resultado: ResultadoDaCurtida | undefined;
    api.curtirVaga(7, 3).subscribe((resposta) => (resultado = resposta));

    conferirCurtida({ tipo: 'candidato', idCandidato: 7, idVaga: 3 });
    expect(resultado).toEqual({ match: true });
  });

  it('empresa curte candidato para uma vaga', () => {
    api.curtirCandidatoComoEmpresa(1, 7, 3).subscribe();

    conferirCurtida({ tipo: 'empresa', idEmpresa: 1, idCandidato: 7, idVaga: 3 });
  });

  it('recrutador curte candidato para uma vaga', () => {
    api.curtirCandidatoComoRecrutador(2, 7, 3).subscribe();

    conferirCurtida({ tipo: 'recrutador', idRecrutador: 2, idCandidato: 7, idVaga: 3 });
  });
});
