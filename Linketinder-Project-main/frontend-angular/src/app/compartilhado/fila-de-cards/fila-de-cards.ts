import {
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, finalize } from 'rxjs';

import { LinhaDoCard } from '../card/card';
import { MensagemService } from '../mensagem/mensagem.service';

export interface DadosDoCard {
  titulo: string;
  afinidade: number;
  linhas: readonly LinhaDoCard[];
}

/**
 * Fila de um card por vez, com afinidade, Curtir e Passar. Os botões ficam desabilitados durante
 * a curtida; erro na curtida mantém o card. Serve à fila de vagas do candidato e à fila de
 * candidatos da vaga.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-fila-de-cards',
  templateUrl: './fila-de-cards.html',
  styleUrl: './fila-de-cards.css',
})
export class FilaDeCards<T> {
  private readonly mensagens = inject(MensagemService);
  private readonly destroyRef = inject(DestroyRef);

  readonly itens = input.required<readonly T[]>();
  readonly montarCard = input.required<(item: T) => DadosDoCard>();
  /** Curte o item e emite `true` quando a curtida deu match. */
  readonly curtir = input.required<(item: T) => Observable<boolean>>();
  readonly mensagemDeMatch = input.required<(item: T) => string>();
  readonly mensagemFinal = input.required<string>();

  /** Volta ao primeiro card sempre que a lista de itens muda. */
  private readonly posicao = linkedSignal({ source: this.itens, computation: () => 0 });
  protected readonly curtindo = signal(false);

  private readonly itemAtual = computed(() => this.itens()[this.posicao()]);
  protected readonly cardAtual = computed(() => {
    const item = this.itemAtual();
    return item === undefined ? null : this.montarCard()(item);
  });

  protected passar(): void {
    this.mensagens.limpar();
    this.posicao.update((posicao) => posicao + 1);
  }

  protected curtirAtual(): void {
    const item = this.itemAtual();
    if (item === undefined || this.curtindo()) {
      return;
    }

    this.mensagens.limpar();
    this.curtindo.set(true);

    this.curtir()(item)
      .pipe(
        finalize(() => this.curtindo.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (houveMatch) => {
          this.posicao.update((posicao) => posicao + 1);
          if (houveMatch) {
            this.mensagens.mostrar(this.mensagemDeMatch()(item), 'sucesso');
          }
        },
        error: (erro: Error) => this.mensagens.mostrar(erro.message),
      });
  }
}
