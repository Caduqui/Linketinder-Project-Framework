import { Component, input } from '@angular/core';

export type LinhaDoCard = readonly [rotulo: string, valor: string];

/**
 * Item de lista com título, afinidade opcional e linhas "rótulo: valor". Valor vazio aparece como
 * "Não informado". Todo texto entra por interpolação (RN-09).
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'li[app-card]',
  host: { class: 'card' },
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card {
  readonly titulo = input.required<string>();
  readonly linhas = input<readonly LinhaDoCard[]>([]);
  readonly afinidade = input<number>();
}
