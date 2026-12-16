import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { CompetenciasApi } from '../../api/competencias-api';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { campoDeTexto } from '../../formularios/campos';
import { competenciasValidas } from '../../formularios/validadores';
import { Competencia } from '../../modelos/competencia';
import { juntarCompetenciasEscolhidas } from '../../regras/competencias-escolhidas';
import { SessaoService } from '../../sessao/sessao.service';

/**
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-competencias',
  imports: [ReactiveFormsModule, ErroDeCampo],
  templateUrl: './competencias.html',
  styleUrl: './competencias.css',
})
export class Competencias implements OnInit {
  private readonly competenciasApi = inject(CompetenciasApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly catalogo = signal<Competencia[]>([]);
  protected readonly carregando = signal(true);
  protected readonly catalogoIndisponivel = signal(false);
  protected readonly enviando = signal(false);

  protected readonly form = new FormGroup({
    marcadas: new FormRecord<FormControl<boolean>>({}),
    digitadas: campoDeTexto(competenciasValidas),
  });

  ngOnInit(): void {
    this.competenciasApi.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (competencias) => {
          competencias.forEach((competencia) =>
            this.form.controls.marcadas.addControl(
              String(competencia.id),
              new FormControl(false, { nonNullable: true }),
            ),
          );
          this.catalogo.set(competencias);
          this.carregando.set(false);
        },
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.catalogoIndisponivel.set(true);
          this.carregando.set(false);
        },
      });
  }

  protected salvar(): void {
    const candidato = this.sessao.usuarioDoTipo('candidato');
    if (!candidato) {
      return;
    }

    if (this.form.controls.digitadas.invalid) {
      this.form.controls.digitadas.markAsTouched();
      return;
    }

    const marcadas = this.form.controls.marcadas.getRawValue();
    const nomesMarcados = this.catalogo().filter((competencia) => marcadas[String(competencia.id)]).map((competencia) => competencia.nome);
    const competencias = juntarCompetenciasEscolhidas(
      nomesMarcados,
      this.form.controls.digitadas.value,
      this.catalogo().map((competencia) => competencia.nome),
    );

    if (competencias.length === 0) {
      this.mensagens.mostrar('Selecione ou digite ao menos uma competência.');
      return;
    }

    this.mensagens.limpar();
    this.enviando.set(true);

    this.competenciasApi.inserir(candidato.id, competencias).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.mensagens.mostrarDepoisDeNavegar('Competências inseridas');
          this.router.navigateByUrl('/candidato/perfil');
        },
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.enviando.set(false);
        },
      });
  }
}
