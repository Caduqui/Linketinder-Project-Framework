import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';

import { CandidatosPorCompetencia } from '../../regras/contagem-de-competencias';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip);

/**
 * Gráfico de barras de candidatos por competência (RN-17), com Chart.js. O eixo Y começa em zero
 * e tem passo 1. O gráfico é destruído quando a tela é deixada.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-grafico-competencias',
  templateUrl: './grafico-competencias.html',
  styleUrl: './grafico-competencias.css',
})
export class GraficoCompetencias {
  readonly contagem = input.required<readonly CandidatosPorCompetencia[]>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private grafico: Chart<'bar'> | null = null;

  protected readonly vazio = computed(() => this.contagem().length === 0);
  protected readonly descricao = computed(
    () =>
      'Candidatos por competência: ' +
      this.contagem()
        .map(({ competencia, quantidade }) => `${competencia}, ${quantidade}`)
        .join('; '),
  );

  constructor() {
    afterRenderEffect(() => this.desenhar(this.contagem(), this.canvas().nativeElement));
    inject(DestroyRef).onDestroy(() => this.grafico?.destroy());
  }

  private desenhar(contagem: readonly CandidatosPorCompetencia[], canvas: HTMLCanvasElement): void {
    const rotulos = contagem.map((item) => item.competencia);
    const quantidades = contagem.map((item) => item.quantidade);

    if (this.grafico) {
      this.grafico.data.labels = rotulos;
      this.grafico.data.datasets[0].data = quantidades;
      this.grafico.update();
      return;
    }

    this.grafico = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: rotulos,
        datasets: [
          {
            label: 'Número de candidatos por competência',
            data: quantidades,
            backgroundColor: '#4caf50',
          },
        ],
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    });
  }
}
