import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { UsuariosApi } from '../../api/usuarios-api';
import { CamposDeEndereco } from '../../compartilhado/campos-de-endereco/campos-de-endereco';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import {
  formatoCep,
  formatoCnpj,
  formatoEmail,
  formatoLugar,
  formatoNomeDeEmpresa,
  obrigatorioAparado,
  tamanhoDaSenha,
  tamanhoMaximoAparado,
} from '../../formularios/validadores';
import { BuscaDeEnderecoPorCep } from '../../formularios/busca-de-endereco-por-cep';
import { campoDeTexto } from '../../formularios/campos';
import { grupoDeEndereco } from '../../formularios/endereco';
import { lerValoresAparados } from '../../formularios/valores-do-formulario';
import { SessaoService } from '../../sessao/sessao.service';

/**
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-cadastro-empresa',
  imports: [ReactiveFormsModule, RouterLink, ErroDeCampo, CamposDeEndereco],
  templateUrl: './cadastro-empresa.html',
  providers: [BuscaDeEnderecoPorCep],
})
export class CadastroEmpresa {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly buscaDeEndereco = inject(BuscaDeEnderecoPorCep);

  protected readonly enviando = signal(false);

  protected readonly form = new FormGroup({
    nome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100), formatoNomeDeEmpresa),
    email: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(200), formatoEmail),
    cnpj: campoDeTexto(obrigatorioAparado, formatoCnpj),
    pais: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100), formatoLugar),
    cep: campoDeTexto(obrigatorioAparado, formatoCep),
    descricao: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(500)),
    senha: campoDeTexto(Validators.required, tamanhoDaSenha),
  });

  protected readonly endereco = grupoDeEndereco();

  constructor() {
    this.buscaDeEndereco.ligar(this.form.controls.cep, this.form.controls.pais, this.endereco);
  }

  protected cadastrar(): void {
    if (this.buscaDeEndereco.bloqueiaEnvio()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.mensagens.limpar();
    this.enviando.set(true);

    this.usuariosApi
      .cadastrarEmpresa(lerValoresAparados(this.form))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (empresa) => {
          this.sessao.iniciar({ tipo: 'empresa', id: empresa.id, nome: empresa.nome });
          this.mensagens.mostrarDepoisDeNavegar('Cadastro realizado');
          this.router.navigateByUrl('/empresa/vagas/nova');
        },
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.enviando.set(false);
        },
      });
  }
}
