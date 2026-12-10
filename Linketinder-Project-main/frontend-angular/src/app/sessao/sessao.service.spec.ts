import { TestBed } from '@angular/core/testing';

import { SessaoService } from './sessao.service';
import { RecrutadorLogado, UsuarioLogado } from '../modelos/sessao';

const CHAVE = 'usuariologado';

describe('SessaoService', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => sessionStorage.clear());

  function criarService(): SessaoService {
    return TestBed.inject(SessaoService);
  }

  it('guarda exatamente tipo, id, nome e idEmpresa do recrutador', () => {
    const recrutador: RecrutadorLogado = {
      tipo: 'recrutador',
      id: 3,
      nome: 'Recrutador Fictício',
      idEmpresa: 9,
    };
    const sessao = criarService();

    sessao.iniciar(recrutador);

    expect(JSON.parse(sessionStorage.getItem(CHAVE)!)).toEqual(recrutador);
    expect(sessao.usuario()).toEqual(recrutador);
  });

  it('não grava senha nem outro campo extra', () => {
    const comExtras = {
      tipo: 'candidato',
      id: 1,
      nome: 'Sandubinha',
      senha: 'senha123',
      email: 'sandubinha@example.com',
      idEmpresa: 5,
    } as unknown as UsuarioLogado;
    const sessao = criarService();

    sessao.iniciar(comExtras);

    const salvo = sessionStorage.getItem(CHAVE)!;
    expect(Object.keys(JSON.parse(salvo))).toEqual(['tipo', 'id', 'nome']);
    expect(salvo).not.toContain('senha');
    expect(salvo).not.toContain('example.com');
    expect(Object.keys(sessao.usuario()!)).toEqual(['tipo', 'id', 'nome']);
  });

  it('recupera a sessão já salva ao ser criado', () => {
    sessionStorage.setItem(
      CHAVE,
      JSON.stringify({ tipo: 'empresa', id: 2, nome: 'Empresa Fictícia' }),
    );

    expect(criarService().usuario()).toEqual({ tipo: 'empresa', id: 2, nome: 'Empresa Fictícia' });
  });

  it('descarta JSON inválido e remove a chave', () => {
    sessionStorage.setItem(CHAVE, '{nao é json');

    expect(criarService().usuario()).toBeNull();
    expect(sessionStorage.getItem(CHAVE)).toBeNull();
  });

  it('descarta sessão salva com tipo desconhecido', () => {
    sessionStorage.setItem(CHAVE, JSON.stringify({ tipo: 'admin', id: 1, nome: 'X' }));

    expect(criarService().usuario()).toBeNull();
    expect(sessionStorage.getItem(CHAVE)).toBeNull();
  });

  it('encerra a sessão limpando o storage e o signal', () => {
    const sessao = criarService();
    sessao.iniciar({ tipo: 'candidato', id: 1, nome: 'Sandubinha' });

    sessao.encerrar();

    expect(sessao.usuario()).toBeNull();
    expect(sessionStorage.getItem(CHAVE)).toBeNull();
  });

  it('devolve o usuário só quando é do tipo pedido', () => {
    const sessao = criarService();
    sessao.iniciar({ tipo: 'empresa', id: 2, nome: 'Empresa Fictícia' });

    expect(sessao.usuarioDoTipo('empresa')).toEqual({
      tipo: 'empresa',
      id: 2,
      nome: 'Empresa Fictícia',
    });
    expect(sessao.usuarioDoTipo('candidato')).toBeNull();
  });
});
