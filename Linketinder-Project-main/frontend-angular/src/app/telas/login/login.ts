import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { UsuariosApi } from '../../api/usuarios-api';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { formatoEmail, obrigatorioAparado } from '../../formularios/validadores';
import { lerValoresAparados } from '../../formularios/valores-do-formulario';
import { TipoUsuario } from '../../modelos/sessao';
import { PAGINA_INICIAL_POR_PERFIL } from '../../sessao/paginas-iniciais';
import { SessaoService } from '../../sessao/sessao.service';

/**
 * Login do perfil da rota (`/login/:tipo`). A senha vai como digitada; o e-mail, sem os espaços
 * das pontas (RN-10).
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, ErroDeCampo],
  templateUrl: './login.html',
})
export class Login {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly tipo = input.required<TipoUsuario>();

  protected readonly rotaDoCadastro = computed(() =>
    this.tipo() === 'recrutador' ? null : `/cadastro/${this.tipo()}`,
  );
  protected readonly enviando = signal(false);

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [obrigatorioAparado, formatoEmail],
    }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  protected entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, senha } = lerValoresAparados(this.form);
    this.mensagens.limpar();
    this.enviando.set(true);

    this.usuariosApi
      .entrar({ tipo: this.tipo(), email, senha })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (usuario) => {
          this.sessao.iniciar(usuario);
          this.router.navigateByUrl(PAGINA_INICIAL_POR_PERFIL[usuario.tipo]);
        },
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.enviando.set(false);
        },
      });
  }
}
