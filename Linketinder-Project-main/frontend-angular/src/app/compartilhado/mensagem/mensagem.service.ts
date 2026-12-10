import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

export type TipoMensagem = 'erro' | 'sucesso';

export interface Mensagem {
  texto: string;
  tipo: TipoMensagem;
}

/**
 * Mensagem de erro ou de sucesso da tela atual. Some quando a tela muda; a mensagem guardada por
 * `mostrarDepoisDeNavegar` aparece na tela de destino e some na navegação seguinte (P-06).
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class MensagemService {
  private readonly mensagem = signal<Mensagem | null>(null);
  private pendente: Mensagem | null = null;

  readonly atual = this.mensagem.asReadonly();

  constructor() {
    inject(Router)
      .events.pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.mensagem.set(this.pendente);
        this.pendente = null;
      });
  }

  mostrar(texto: string, tipo: TipoMensagem = 'erro'): void {
    this.mensagem.set({ texto, tipo });
  }

  mostrarDepoisDeNavegar(texto: string, tipo: TipoMensagem = 'sucesso'): void {
    this.pendente = { texto, tipo };
  }

  limpar(): void {
    this.mensagem.set(null);
  }
}
