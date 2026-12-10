import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { UsuariosApi } from '../../api/usuarios-api';
import { VagasApi } from '../../api/vagas-api';
import { Card, LinhaDoCard } from '../../compartilhado/card/card';
import { GraficoCompetencias } from '../../compartilhado/grafico-competencias/grafico-competencias';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { CandidatoAnonimo } from '../../modelos/candidato';
import { Vaga } from '../../modelos/vaga';
import { contarCandidatosPorCompetencia } from '../../regras/contagem-de-competencias';
import { SessaoService } from '../../sessao/sessao.service';

/**
 * Perfil da empresa: as vagas dela, a lista anônima de todos os candidatos e o gráfico de
 * candidatos por competência (RN-17, P-04). Os candidatos chegam como CandidatoAnonimo (RN-22).
 * Cada bloco carrega e mostra o próprio erro.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-perfil-empresa',
  imports: [RouterLink, Card, GraficoCompetencias],
  templateUrl: './perfil-empresa.html',
  styleUrl: './perfil-empresa.css',
})
export class PerfilEmpresa implements OnInit {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly vagasApi = inject(VagasApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly vagas = signal<Vaga[] | null>(null);
  protected readonly vagasIndisponiveis = signal(false);
  protected readonly candidatos = signal<CandidatoAnonimo[] | null>(null);
  protected readonly candidatosIndisponiveis = signal(false);

  protected readonly contagem = computed(() => {
    const candidatos = this.candidatos();
    return candidatos ? contarCandidatosPorCompetencia(candidatos) : null;
  });

  ngOnInit(): void {
    const empresa = this.sessao.usuarioDoTipo('empresa');
    if (!empresa) {
      return;
    }

    this.vagasApi
      .listarDaEmpresa(empresa.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vagas) => this.vagas.set(vagas),
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.vagasIndisponiveis.set(true);
        },
      });

    this.usuariosApi
      .listarCandidatosAnonimos()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (candidatos) => this.candidatos.set(candidatos),
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.candidatosIndisponiveis.set(true);
        },
      });
  }

  protected linhasDaVaga(vaga: Vaga): LinhaDoCard[] {
    return [
      ['Localização', `${vaga.cidade} - ${vaga.estado}`],
      ['Competências', vaga.competencias.join(', ')],
    ];
  }

  protected linhasDoCandidato(candidato: CandidatoAnonimo): LinhaDoCard[] {
    return [
      ['Formação', candidato.formacao],
      ['Descrição', candidato.descricao],
      ['Competências', candidato.competencias.join(', ')],
    ];
  }
}
