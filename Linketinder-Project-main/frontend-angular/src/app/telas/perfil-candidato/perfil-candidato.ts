import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { UsuariosApi } from '../../api/usuarios-api';
import { VagasApi } from '../../api/vagas-api';
import { Card, LinhaDoCard } from '../../compartilhado/card/card';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { Candidato } from '../../modelos/candidato';
import { VagaParaCandidato } from '../../modelos/vaga';
import { calcularAfinidade, ordenarPorAfinidadeEId } from '../../regras/afinidade';
import { SessaoService } from '../../sessao/sessao.service';

/**
 * Perfil do candidato: os dados dele e a lista de todas as vagas, por afinidade e depois pelo id
 * (RN-14, P-03). As vagas chegam sem a empresa (RN-22).
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-perfil-candidato',
  imports: [RouterLink, Card],
  templateUrl: './perfil-candidato.html',
  styleUrl: './perfil-candidato.css',
})
export class PerfilCandidato implements OnInit {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly vagasApi = inject(VagasApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly candidato = signal<Candidato | null>(null);
  protected readonly vagas = signal<VagaParaCandidato[] | null>(null);
  protected readonly candidatoIndisponivel = signal(false);
  protected readonly vagasIndisponiveis = signal(false);

  protected readonly vagasOrdenadas = computed(() => {
    const candidato = this.candidato();
    const vagas = this.vagas();
    if (!candidato || !vagas) {
      return null;
    }
    return ordenarPorAfinidadeEId(vagas, (vaga) =>
      calcularAfinidade(candidato.competencias, vaga.competencias),
    );
  });

  ngOnInit(): void {
    const usuario = this.sessao.usuarioDoTipo('candidato');
    if (!usuario) {
      return;
    }

    this.usuariosApi
      .buscarCandidato(usuario.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (candidato) => this.candidato.set(candidato),
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.candidatoIndisponivel.set(true);
        },
      });

    this.vagasApi
      .listarParaCandidato()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vagas) => this.vagas.set(vagas),
        error: (erro: Error) => {
          this.mensagens.mostrar(erro.message);
          this.vagasIndisponiveis.set(true);
        },
      });
  }

  protected linhasDaVaga(vaga: VagaParaCandidato): LinhaDoCard[] {
    return [
      ['Descrição', vaga.descricao],
      ['Localização', `${vaga.cidade} - ${vaga.estado}`],
      ['Competências', vaga.competencias.join(', ')],
    ];
  }
}
