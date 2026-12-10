import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';

import { CurtidasApi } from '../../api/curtidas-api';
import { RecrutadoresApi } from '../../api/recrutadores-api';
import { UsuariosApi } from '../../api/usuarios-api';
import { VagasApi } from '../../api/vagas-api';
import { DadosDoCard, FilaDeCards } from '../../compartilhado/fila-de-cards/fila-de-cards';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { CandidatoAnonimo } from '../../modelos/candidato';
import { EmpresaLogada, RecrutadorLogado } from '../../modelos/sessao';
import { Vaga } from '../../modelos/vaga';
import { ComAfinidade, calcularAfinidade, ordenarPorAfinidade } from '../../regras/afinidade';
import { PAGINA_INICIAL_POR_PERFIL } from '../../sessao/paginas-iniciais';
import { SessaoService } from '../../sessao/sessao.service';

type CandidatoNaFila = ComAfinidade<CandidatoAnonimo>;

type Estado =
  | { tipo: 'carregando' }
  | { tipo: 'invalida' }
  | { tipo: 'negada'; texto: string }
  | { tipo: 'indisponivel' }
  | { tipo: 'pronta'; vaga: Vaga; candidatos: CandidatoNaFila[] };

/**
 * Fila de candidatos de uma vaga, para a empresa dona da vaga ou para o recrutador a quem ela foi
 * atribuída (RN-19). Os candidatos chegam como CandidatoAnonimo (RN-22) e só entram os com
 * afinidade acima de 0%.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-candidatos-da-vaga',
  imports: [RouterLink, FilaDeCards],
  templateUrl: './candidatos-da-vaga.html',
  styleUrl: './candidatos-da-vaga.css',
})
export class CandidatosDaVaga implements OnInit {
  private readonly usuariosApi = inject(UsuariosApi);
  private readonly vagasApi = inject(VagasApi);
  private readonly recrutadoresApi = inject(RecrutadoresApi);
  private readonly curtidasApi = inject(CurtidasApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly destroyRef = inject(DestroyRef);

  /** O `:id` da rota. */
  readonly id = input.required<string>();

  protected readonly estado = signal<Estado>({ tipo: 'carregando' });
  protected readonly paginaInicial = computed(() => {
    const usuario = this.sessao.usuario();
    return usuario ? PAGINA_INICIAL_POR_PERFIL[usuario.tipo] : '/';
  });

  protected readonly montarCard = ({
    item: candidato,
    afinidade,
  }: CandidatoNaFila): DadosDoCard => ({
    titulo: `Candidato ${candidato.id}`,
    afinidade,
    linhas: [
      ['Formação', candidato.formacao],
      ['Descrição', candidato.descricao],
      ['Competências', candidato.competencias.join(', ')],
    ],
  });

  protected readonly curtir = ({ item: candidato }: CandidatoNaFila): Observable<boolean> => {
    const estado = this.estado();
    const usuario = this.usuarioDaFila();
    if (estado.tipo !== 'pronta' || !usuario) {
      throw new Error('A vaga não está carregada.');
    }

    const curtida =
      usuario.tipo === 'empresa'
        ? this.curtidasApi.curtirCandidatoComoEmpresa(usuario.id, candidato.id, estado.vaga.id)
        : this.curtidasApi.curtirCandidatoComoRecrutador(usuario.id, candidato.id, estado.vaga.id);
    return curtida.pipe(map((resultado) => resultado.match));
  };

  protected readonly mensagemDeMatch = ({ item: candidato }: CandidatoNaFila): string => {
    const estado = this.estado();
    const nomeDaVaga = estado.tipo === 'pronta' ? estado.vaga.nome : '';
    return `Deu match com o candidato ${candidato.id} para a vaga "${nomeDaVaga}"!`;
  };

  ngOnInit(): void {
    const idVaga = lerIdDaVaga(this.id());
    const usuario = this.usuarioDaFila();

    if (idVaga === null) {
      this.estado.set({ tipo: 'invalida' });
      return;
    }
    if (!usuario) {
      return;
    }

    const vagasDoUsuario =
      usuario.tipo === 'empresa'
        ? this.vagasApi.listarDaEmpresa(usuario.id)
        : this.recrutadoresApi.listarVagas(usuario.id);

    vagasDoUsuario.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (vagas) => {
        const vaga = vagas.find((vagaDoUsuario) => vagaDoUsuario.id === idVaga);
        if (!vaga) {
          this.estado.set({
            tipo: 'negada',
            texto:
              usuario.tipo === 'empresa'
                ? 'Esta vaga não existe ou não pertence à sua empresa.'
                : 'Esta vaga não existe ou não está atribuída a você.',
          });
          return;
        }
        this.carregarCandidatos(vaga);
      },
      error: (erro: Error) => this.falhar(erro),
    });
  }

  private carregarCandidatos(vaga: Vaga): void {
    this.usuariosApi
      .listarCandidatosAnonimos()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (candidatos) => {
          const naFila = ordenarPorAfinidade(candidatos, (candidato) =>
            calcularAfinidade(candidato.competencias, vaga.competencias),
          ).filter(({ afinidade }) => afinidade > 0);
          this.estado.set({ tipo: 'pronta', vaga, candidatos: naFila });
        },
        error: (erro: Error) => this.falhar(erro),
      });
  }

  private falhar(erro: Error): void {
    this.mensagens.mostrar(erro.message);
    this.estado.set({ tipo: 'indisponivel' });
  }

  private usuarioDaFila(): EmpresaLogada | RecrutadorLogado | null {
    return this.sessao.usuarioDoTipo('empresa') ?? this.sessao.usuarioDoTipo('recrutador');
  }
}

/** Só aceita inteiro positivo escrito com dígitos. */
function lerIdDaVaga(texto: string): number | null {
  if (!/^\d+$/.test(texto)) {
    return null;
  }
  const id = Number(texto);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
