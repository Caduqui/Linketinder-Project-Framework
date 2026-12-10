import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { UsuariosApi } from '../../api/usuarios-api';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import {
  dataExistenteNaoFutura,
  formatoCep,
  formatoCpf,
  formatoEmail,
  obrigatorioAparado,
  tamanhoDaSenha,
  tamanhoMaximoAparado,
} from '../../formularios/validadores';
import { campoDeTexto } from '../../formularios/campos';
import { lerValoresAparados } from '../../formularios/valores-do-formulario';
import { SessaoService } from '../../sessao/sessao.service';

/**
 * Cadastro de candidato, com os validadores do ValidadorDeCadastro (RN-11). Com o 201, abre a
 * sessão e vai para a inserção de competências.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-cadastro-candidato',
  imports: [ReactiveFormsModule, RouterLink, ErroDeCampo],
  templateUrl: './cadastro-candidato.html',
})
export class CadastroCandidato {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly enviando = signal(false);

  protected readonly form = new FormGroup({
    nome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(50)),
    sobrenome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(50)),
    dataNascimento: campoDeTexto(obrigatorioAparado, dataExistenteNaoFutura()),
    email: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(200), formatoEmail),
    cpf: campoDeTexto(obrigatorioAparado, formatoCpf),
    pais: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100)),
    cep: campoDeTexto(obrigatorioAparado, formatoCep),
    descricao: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(500)),
    formacao: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100)),
    senha: campoDeTexto(Validators.required, tamanhoDaSenha),
  });

  protected cadastrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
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
