import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  convertToParamMap,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { perfilExigido, somenteDeslogado, tipoDeLoginValido } from './guards';
import { SessaoService } from './sessao.service';
import { UsuarioLogado } from '../modelos/sessao';

describe('guards de rota', () => {
  const rota = {} as ActivatedRouteSnapshot;
  const estado = {} as RouterStateSnapshot;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });
  afterEach(() => sessionStorage.clear());

  function logar(usuario: UsuarioLogado): void {
    TestBed.inject(SessaoService).iniciar(usuario);
  }

  function destino(resultado: unknown): string | true {
    if (resultado === true) {
      return true;
    }
    expect(resultado).toBeInstanceOf(UrlTree);
    return TestBed.inject(Router).serializeUrl(resultado as UrlTree);
  }

  function rodar(
    guard: ReturnType<typeof perfilExigido>,
    rotaAtivada: ActivatedRouteSnapshot = rota,
  ): string | true {
    return destino(TestBed.runInInjectionContext(() => guard(rotaAtivada, estado)));
  }

  function rotaComTipo(tipo: string): ActivatedRouteSnapshot {
    return { paramMap: convertToParamMap({ tipo }) } as ActivatedRouteSnapshot;
  }

  describe('perfilExigido', () => {
    it('leva o candidato logado da rota de empresa para o perfil dele', () => {
      logar({ tipo: 'candidato', id: 1, nome: 'Sandubinha' });

      expect(rodar(perfilExigido('empresa'))).toBe('/candidato/perfil');
    });

    it('leva a empresa logada da rota de candidato para o perfil dela', () => {
      logar({ tipo: 'empresa', id: 2, nome: 'Empresa Fictícia' });

      expect(rodar(perfilExigido('candidato'))).toBe('/empresa/perfil');
    });

    it('leva o recrutador logado da rota de empresa para as vagas dele', () => {
      logar({ tipo: 'recrutador', id: 3, nome: 'Recrutador Fictício', idEmpresa: 2 });

      expect(rodar(perfilExigido('empresa'))).toBe('/recrutador/vagas');
    });

    it('sem sessão, leva ao login do primeiro perfil aceito', () => {
      expect(rodar(perfilExigido('empresa', 'recrutador'))).toBe('/login/empresa');
      expect(rodar(perfilExigido('candidato'))).toBe('/login/candidato');
    });

    it('deixa passar quem tem um dos perfis aceitos', () => {
      logar({ tipo: 'recrutador', id: 3, nome: 'Recrutador Fictício', idEmpresa: 2 });

      expect(rodar(perfilExigido('empresa', 'recrutador'))).toBe(true);
    });
  });

  describe('somenteDeslogado', () => {
    it('leva quem está logado para a página inicial do perfil', () => {
      logar({ tipo: 'candidato', id: 1, nome: 'Sandubinha' });

      expect(rodar(somenteDeslogado)).toBe('/candidato/perfil');
    });

    it('deixa passar quem não está logado', () => {
      expect(rodar(somenteDeslogado)).toBe(true);
    });
  });

  describe('tipoDeLoginValido', () => {
    it('deixa passar candidato, empresa e recrutador', () => {
      ['candidato', 'empresa', 'recrutador'].forEach((tipo) =>
        expect(rodar(tipoDeLoginValido, rotaComTipo(tipo))).toBe(true),
      );
    });

    it('leva tipo desconhecido para a home', () => {
      expect(rodar(tipoDeLoginValido, rotaComTipo('xyz'))).toBe('/');
    });
  });
});
