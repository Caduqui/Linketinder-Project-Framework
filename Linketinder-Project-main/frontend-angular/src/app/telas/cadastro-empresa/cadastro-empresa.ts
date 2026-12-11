import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { UsuariosApi } from '../../api/usuarios-api';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import {
  formatoCep,
  formatoCnpj,
  formatoEmail,
  obrigatorioAparado,
  tamanhoDaSenha,
  tamanhoMaximoAparado,
} from '../../formularios/validadores';
import { campoDeTexto } from '../../formularios/campos';
import { lerValoresAparados } from '../../formularios/valores-do-formulario';
import { SessaoService } from '../../sessao/sessao.service';

/**
 * Cadastro de empresa, com os validadores do ValidadorDeCadastro (RN-12). Com o 201, abre a
 * sessão e vai para o cadastro de vaga.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-cadastro-empresa',
  imports: [ReactiveFormsModule, RouterLink, ErroDeCampo],
  templateUrl: './cadastro-empresa.html',
})
export class CadastroEmpresa {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly enviando = signal(false);

  protected readonly form = new FormGroup({
    nome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100)),
    email: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(200), formatoEmail),
    cnpj: campoDeTexto(obrigatorioAparado, formatoCnpj),
    pais: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100)),
    cep: campoDeTexto(obrigatorioAparado, formatoCep),
    descricao: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(500)),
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
