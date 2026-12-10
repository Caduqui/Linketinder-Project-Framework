import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { RecrutadoresApi } from '../../api/recrutadores-api';
import { Card, LinhaDoCard } from '../../compartilhado/card/card';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { Vaga } from '../../modelos/vaga';
import { SessaoService } from '../../sessao/sessao.service';

/**
 * Vagas atribuídas ao recrutador logado, cada uma com o link para a fila de candidatos (RN-18).
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-vagas-recrutador',
  imports: [RouterLink, Card],
  templateUrl: './vagas-recrutador.html',
  styleUrl: './vagas-recrutador.css',
})
export class VagasRecrutador implements OnInit {
  private readonly recrutadoresApi = inject(RecrutadoresApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly vagas = signal<Vaga[] | null>(null);
  protected readonly indisponivel = signal(false);

  ngOnInit(): void {
    const recrutador = this.sessao.usuarioDoTipo('recrutador');
    if (!recrutador) {
      return;
    }

    this.recrutadoresApi
      .listarVagas(recrutador.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vagas) => this.vagas.set(vagas),
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.indisponivel.set(true);
        },
      });
  }

  protected linhasDaVaga(vaga: Vaga): LinhaDoCard[] {
    return [
      ['Localização', `${vaga.cidade} - ${vaga.estado}`],
      ['Competências', vaga.competencias.join(', ')],
    ];
  }
}
