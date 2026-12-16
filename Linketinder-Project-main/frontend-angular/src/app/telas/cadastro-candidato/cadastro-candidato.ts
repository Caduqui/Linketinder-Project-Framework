import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { UsuariosApi } from '../../api/usuarios-api';
import { CamposDeEndereco } from '../../compartilhado/campos-de-endereco/campos-de-endereco';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import {
  dataExistenteNaoFutura,
  formatoCep,
  formatoCpf,
  formatoEmail,
  formatoLugar,
  formatoNomeDePessoa,
  obrigatorioAparado,
  tamanhoDaSenha,
  tamanhoMaximoAparado,
} from '../../formularios/validadores';
import { BuscaDeEnderecoPorCep } from '../../formularios/busca-de-endereco-por-cep';
import { campoDeTexto } from '../../formularios/campos';
import { grupoDeContato } from '../../formularios/contato';
import { grupoDeEndereco } from '../../formularios/endereco';
import { lerValoresAparados } from '../../formularios/valores-do-formulario';
import { SessaoService } from '../../sessao/sessao.service';

/**
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-cadastro-candidato',
  imports: [ReactiveFormsModule, RouterLink, ErroDeCampo, CamposDeEndereco],
  templateUrl: './cadastro-candidato.html',
  providers: [BuscaDeEnderecoPorCep],
})
export class CadastroCandidato {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly buscaDeEndereco = inject(BuscaDeEnderecoPorCep);

  protected readonly enviando = signal(false);

  protected readonly form = new FormGroup({
    nome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(50), formatoNomeDePessoa),
    sobrenome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(50), formatoNomeDePessoa),
    dataNascimento: campoDeTexto(obrigatorioAparado, dataExistenteNaoFutura()),
    email: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(200), formatoEmail),
    cpf: campoDeTexto(obrigatorioAparado, formatoCpf),
    pais: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100), formatoLugar),
    cep: campoDeTexto(obrigatorioAparado, formatoCep),
    descricao: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(500)),
    formacao: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100)),
    senha: campoDeTexto(Validators.required, tamanhoDaSenha),
  });

  protected readonly endereco = grupoDeEndereco();
  protected readonly contato = grupoDeContato();

  constructor() {
    this.buscaDeEndereco.ligar(this.form.controls.cep, this.form.controls.pais, this.endereco);
  }

  protected cadastrar(): void {
    if (this.buscaDeEndereco.bloqueiaEnvio()) {
      return;
    }

    if (this.form.invalid || this.contato.invalid) {
      this.form.markAllAsTouched();
      this.contato.markAllAsTouched();
      return;
    }

    this.mensagens.limpar();
    this.enviando.set(true);

    this.usuariosApi
      .cadastrarCandidato(lerValoresAparados(this.form))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (candidato) => {
          this.sessao.iniciar({ tipo: 'candidato', id: candidato.id, nome: candidato.nome });
          this.mensagens.mostrarDepoisDeNavegar('Cadastro realizado');
          this.router.navigateByUrl('/candidato/competencias');
        },
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.enviando.set(false);
        },
      });
  }
}
