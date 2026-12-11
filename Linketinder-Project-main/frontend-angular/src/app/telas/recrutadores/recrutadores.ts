import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormRecord,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';

import { RecrutadoresApi } from '../../api/recrutadores-api';
import { VagasApi } from '../../api/vagas-api';
import { ErroDeCampo } from '../../compartilhado/erro-de-campo/erro-de-campo';
import { MensagemService } from '../../compartilhado/mensagem/mensagem.service';
import { campoDeTexto } from '../../formularios/campos';
import {
  dataExistenteNaoFutura,
  formatoCpf,
  formatoEmail,
  obrigatorioAparado,
  tamanhoDaSenha,
  tamanhoMaximoAparado,
} from '../../formularios/validadores';
import { lerValoresAparados } from '../../formularios/valores-do-formulario';
import { AREAS_DE_RECRUTAMENTO, AreaDeRecrutamento, Recrutador } from '../../modelos/recrutador';
import { Vaga } from '../../modelos/vaga';
import { SessaoService } from '../../sessao/sessao.service';

interface RecrutadorComVagas {
  recrutador: Recrutador;
  vagas: Vaga[];
}

/**
 * Recrutadores da empresa (RN-20): cadastro, contagem por área (com as áreas zeradas), vagas
 * atribuídas com Remover, atribuição de vaga e exclusão com confirmação. Depois de cada alteração,
 * a lista é recarregada e aparece a mensagem de sucesso. Os cartões não têm CPF, data de
 * nascimento nem senha.
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-recrutadores',
  imports: [ReactiveFormsModule, ErroDeCampo],
  templateUrl: './recrutadores.html',
  styleUrl: './recrutadores.css',
})
export class Recrutadores implements OnInit {
  private readonly recrutadoresApi = inject(RecrutadoresApi);
  private readonly vagasApi = inject(VagasApi);
  private readonly sessao = inject(SessaoService);
  private readonly mensagens = inject(MensagemService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly areas = AREAS_DE_RECRUTAMENTO;
  protected readonly recrutadores = signal<RecrutadorComVagas[] | null>(null);
  protected readonly vagasDaEmpresa = signal<Vaga[]>([]);
  protected readonly indisponivel = signal(false);
  /** Uma alteração por vez: os botões ficam desabilitados até a lista ser recarregada. */
  protected readonly ocupado = signal(false);

  protected readonly contagemPorArea = computed(() => {
    const recrutadores = this.recrutadores() ?? [];
    return this.areas.map((area) => ({
      area,
      quantidade: recrutadores.filter(({ recrutador }) => recrutador.area === area).length,
    }));
  });

  protected readonly form = new FormGroup({
    nome: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(50)),
    area: new FormControl<AreaDeRecrutamento | ''>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    descricao: campoDeTexto(tamanhoMaximoAparado(500)),
    email: campoDeTexto(obrigatorioAparado, tamanhoMaximoAparado(200), formatoEmail),
    cpf: campoDeTexto(obrigatorioAparado, formatoCpf),
    dataNascimento: campoDeTexto(obrigatorioAparado, dataExistenteNaoFutura()),
    // O ValidadorDeRecrutador recusa senha só com espaços; ela é enviada sem aparar.
    senha: campoDeTexto(obrigatorioAparado, tamanhoDaSenha),
  });

  /** A vaga escolhida no `select` de cada recrutador, pelo id do recrutador. */
  protected readonly vagaEscolhida = new FormRecord<FormControl<number | null>>({});

  ngOnInit(): void {
    this.recarregar().subscribe({
      error: (erro: Error) => {
        this.mensagens.mostrar(erro.message);
        this.indisponivel.set(true);
      },
    });
  }

  protected vagasDisponiveis(dados: RecrutadorComVagas): Vaga[] {
    const atribuidas = new Set(dados.vagas.map((vaga) => vaga.id));
    return this.vagasDaEmpresa().filter((vaga) => !atribuidas.has(vaga.id));
  }

  protected textoSemVagas(): string {
    return this.vagasDaEmpresa().length > 0
      ? 'Todas as vagas já estão atribuídas'
      : 'Cadastre uma vaga antes de atribuí-la';
  }

  protected controleDaVaga(idRecrutador: number): FormControl<number | null> {
    return this.vagaEscolhida.controls[String(idRecrutador)];
  }

  protected cadastrar(): void {
    const empresa = this.sessao.usuarioDoTipo('empresa');
    if (!empresa) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { area, ...valores } = lerValoresAparados(this.form);
    this.alterar(
      this.recrutadoresApi.cadastrar({
        ...valores,
        area: area as AreaDeRecrutamento,
        idEmpresa: empresa.id,
      }),
      'Recrutador cadastrado.',
      () => this.form.reset(),
    );
  }

  protected atribuir(idRecrutador: number): void {
    const idVaga = this.controleDaVaga(idRecrutador).value;
    if (!idVaga) {
      this.mensagens.mostrar('Selecione uma vaga para atribuir.');
      return;
    }
    this.alterar(
      this.recrutadoresApi.atribuirVaga(idRecrutador, idVaga),
      'Vaga atribuída ao recrutador.',
    );
  }

  protected remover(idRecrutador: number, idVaga: number): void {
    this.alterar(
      this.recrutadoresApi.removerVaga(idRecrutador, idVaga),
      'Vaga removida do recrutador.',
    );
  }

  protected excluir(recrutador: Recrutador): void {
    if (!window.confirm(`Deseja excluir o recrutador ${recrutador.nome}?`)) {
      return;
    }
    this.alterar(this.recrutadoresApi.excluir(recrutador.id), 'Recrutador excluído.');
  }

  private alterar(acao: Observable<unknown>, sucesso: string, depois?: () => void): void {
    this.mensagens.limpar();
    this.ocupado.set(true);

    acao.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        depois?.();
        this.recarregar().subscribe({
          next: () => {
            this.mensagens.mostrar(sucesso, 'sucesso');
            this.ocupado.set(false);
          },
          error: (erro: Error) => {
            this.mensagens.mostrar(`${sucesso} A lista não pôde ser atualizada: ${erro.message}`);
            this.ocupado.set(false);
          },
        });
      },
      error: (erro: Error) => {
        this.mensagens.mostrar(erro.message);
        this.ocupado.set(false);
      },
    });
  }

  /** Busca recrutadores e vagas da empresa e as vagas de cada recrutador. */
  private recarregar(): Observable<void> {
    const empresa = this.sessao.usuarioDoTipo('empresa');
    if (!empresa) {
      return of(undefined);
    }

    return forkJoin([
      this.recrutadoresApi.listarDaEmpresa(empresa.id),
      this.vagasApi.listarDaEmpresa(empresa.id),
    ]).pipe(
      switchMap(([recrutadores, vagas]) => {
        const comVagas = recrutadores.map((recrutador) =>
          this.recrutadoresApi
            .listarVagas(recrutador.id)
            .pipe(map((vagasDoRecrutador) => ({ recrutador, vagas: vagasDoRecrutador }))),
        );
        return (comVagas.length > 0 ? forkJoin(comVagas) : of([])).pipe(
          map((dados) => ({ dados, vagas })),
        );
      }),
      map(({ dados, vagas }) => {
        Object.keys(this.vagaEscolhida.controls).forEach((id) =>
          this.vagaEscolhida.removeControl(id),
        );
        dados.forEach(({ recrutador }) =>
          this.vagaEscolhida.addControl(
            String(recrutador.id),
            new FormControl<number | null>(null),
          ),
        );
        this.vagasDaEmpresa.set(vagas);
        this.recrutadores.set(dados);
        this.indisponivel.set(false);
      }),
      takeUntilDestroyed(this.destroyRef),
    );
  }
}
