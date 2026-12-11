import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, map } from 'rxjs';

import { CurtidasApi } from '../../api/curtidas-api';
import { UsuariosApi } from '../../api/usuarios-api';
import { VagasApi } from '../../api/vagas-api';
import { DadosDoCard, FilaDeCards } from '../../compartilhado/fila-de-cards/fila-de-cards';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { VagaParaCandidato } from '../../modelos/vaga';
import { ComAfinidade, calcularAfinidade, ordenarPorAfinidade } from '../../regras/afinidade';
import { SessaoService } from '../../sessao/sessao.service';

type VagaNaFila = ComAfinidade<VagaParaCandidato>;

/**
 * Fila de vagas do candidato: todas as vagas, por afinidade, com sorteio no empate (RN-15). Nem o
 * card nem a mensagem de match têm a empresa.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-fila-de-vagas',
  imports: [FilaDeCards],
  templateUrl: './fila-de-vagas.html',
  styleUrl: './fila-de-vagas.css',
})
export class FilaDeVagas implements OnInit {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly vagasApi = inject(VagasApi);
  private readonly curtidasApi = inject(CurtidasApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly competencias = signal<string[] | null>(null);
  protected readonly vagas = signal<VagaNaFila[] | null>(null);
  protected readonly indisponivel = signal(false);

  protected readonly montarCard = ({ item: vaga, afinidade }: VagaNaFila): DadosDoCard => ({
    titulo: vaga.nome,
    afinidade,
    linhas: [
      ['Descrição', vaga.descricao],
      ['Localização', `${vaga.cidade} - ${vaga.estado}`],
      ['Competências', vaga.competencias.join(', ')],
    ],
  });

  protected readonly curtir = ({ item: vaga }: VagaNaFila) =>
    this.curtidasApi
      .curtirVaga(this.idDoCandidato(), vaga.id)
      .pipe(map((resultado) => resultado.match));

  protected readonly mensagemDeMatch = ({ item: vaga }: VagaNaFila) =>
    `Deu match com a vaga "${vaga.nome}"! A empresa também se interessou por você.`;

  ngOnInit(): void {
    forkJoin([
      this.usuariosApi.buscarCandidato(this.idDoCandidato()),
      this.vagasApi.listarParaCandidato(),
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ([candidato, vagas]) => {
          this.competencias.set(candidato.competencias);
          this.vagas.set(
            ordenarPorAfinidade(vagas, (vaga) =>
              calcularAfinidade(candidato.competencias, vaga.competencias),
            ),
          );
        },
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.indisponivel.set(true);
        },
      });
  }

  private idDoCandidato(): number {
    return this.sessao.usuarioDoTipo('candidato')?.id ?? 0;
  }
}
