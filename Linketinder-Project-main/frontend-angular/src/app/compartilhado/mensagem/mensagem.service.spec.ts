import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { MensagemService } from './mensagem.service';

@Component({ template: '' })
class TelaVazia {}

describe('MensagemService', () => {
  let mensagens: MensagemService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'a', component: TelaVazia },
          { path: 'b', component: TelaVazia },
          { path: 'c', component: TelaVazia },
        ]),
      ],
    });
    mensagens = TestBed.inject(MensagemService);
    router = TestBed.inject(Router);
  });

  it('mostra a mensagem na hora, como erro por padrão', () => {
    mensagens.mostrar('Falhou');

    expect(mensagens.atual()).toEqual({ texto: 'Falhou', tipo: 'erro' });
  });

  it('mostra mensagem de sucesso', () => {
    mensagens.mostrar('Recrutador cadastrado.', 'sucesso');

    expect(mensagens.atual()).toEqual({ texto: 'Recrutador cadastrado.', tipo: 'sucesso' });
  });

  it('limpa a mensagem', () => {
    mensagens.mostrar('Falhou');

    mensagens.limpar();

    expect(mensagens.atual()).toBeNull();
  });

  it('some a mensagem atual quando a tela muda', async () => {
    await router.navigateByUrl('/a');
    mensagens.mostrar('Falhou');

    await router.navigateByUrl('/b');

    expect(mensagens.atual()).toBeNull();
  });

  it('mostra depois da próxima navegação e some na seguinte', async () => {
    await router.navigateByUrl('/a');

    mensagens.mostrarDepoisDeNavegar('Cadastro realizado');
    expect(mensagens.atual()).toBeNull();

    await router.navigateByUrl('/b');
    expect(mensagens.atual()).toEqual({ texto: 'Cadastro realizado', tipo: 'sucesso' });

    await router.navigateByUrl('/c');
    expect(mensagens.atual()).toBeNull();
  });
});
