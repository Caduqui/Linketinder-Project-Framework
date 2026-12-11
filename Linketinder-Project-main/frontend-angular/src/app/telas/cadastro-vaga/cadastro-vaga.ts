import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { VagasApi } from '../../api/vagas-api';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { campoDeTexto } from '../../formularios/campos';
import {
  competenciasAte50,
  exatamenteDuasLetras,
  obrigatorioAparado,
  tamanhoMaximoAparado,
} from '../../formularios/validadores';
import { lerValoresAparados } from '../../formularios/valores-do-formulario';
import { juntarCompetenciasEscolhidas } from '../../regras/competencias-escolhidas';
import { SessaoService } from '../../sessao/sessao.service';

/**
 * Cadastro de vaga da empresa logada (RN-16, P-07). O estado vai em maiúsculas e as competências
 * vão separadas, aparadas e sem repetidas. A publicação no Kafka continua com o MS Vagas.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-cadastro-vaga',
  imports: [ReactiveFormsModule, ErroDeCampo],
  templateUrl: './cadastro-vaga.html',
})
export class CadastroVaga {
  private readonly vagasApi = inject(VagasApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly empresa = computed(() => this.sessao.usuarioDoTipo('empresa'));
  protected readonly enviando = signal(false);

  protected readonly form = new FormGroup({
    nome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100)),
    descricao: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(500)),
    estado: campoDeTexto(obrigatorioAparado, exatamenteDuasLetras),
    cidade: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(100)),
    competencias: campoDeTexto(obrigatorioAparado, competenciasAte50),
  });

  protected cadastrar(): void {
    const empresa = this.empresa();
    if (!empresa) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = lerValoresAparados(this.form);
    this.mensagens.limpar();
    this.enviando.set(true);

    this.vagasApi
      .cadastrar({
        nome: valores.nome,
        descricao: valores.descricao,
        estado: valores.estado.toUpperCase(),
        cidade: valores.cidade,
        idEmpresa: empresa.id,
        competencias: juntarCompetenciasEscolhidas([], valores.competencias, []),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.mensagens.mostrarDepoisDeNavegar('Vaga cadastrada');
          this.router.navigateByUrl('/empresa/perfil');
        },
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.enviando.set(false);
        },
      });
  }
}
