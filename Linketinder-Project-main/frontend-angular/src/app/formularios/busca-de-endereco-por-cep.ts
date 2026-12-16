import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { distinctUntilChanged, EMPTY, map, switchMap, tap } from 'rxjs';

import { CepApi } from '../api/cep-api';
import { EnderecoDoCep, ResultadoDeCep } from '../modelos/endereco';
import { digitosDoCep } from '../regras/cep';
import { GrupoDeEndereco } from './endereco';

export type SituacaoDaBusca = 'ocioso' | 'buscando' | ResultadoDeCep['situacao'];

const PAIS_DO_VIACEP = 'Brasil';
const SEM_ENDERECO: EnderecoDoCep = { logradouro: '', bairro: '', cidade: '', estado: '' };

const MENSAGENS: Partial<Record<SituacaoDaBusca, string>> = {
  buscando: 'Buscando endereço...',
  naoEncontrado: 'CEP não encontrado. Confira o número digitado.',
  indisponivel: 'Não foi possível consultar o CEP agora. Preencha o endereço manualmente.',
};

/**
 *
 * @author Guilherme Lima Conte
 */
@Injectable()
export class BuscaDeEnderecoPorCep {
  private readonly cepApi = inject(CepApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly situacaoAtual = signal<SituacaoDaBusca>('ocioso');

  readonly situacao = this.situacaoAtual.asReadonly();
  readonly mensagem = computed(() => MENSAGENS[this.situacaoAtual()] ?? null);
  readonly bloqueiaEnvio = computed(
    () => this.situacaoAtual() === 'buscando' || this.situacaoAtual() === 'naoEncontrado',
  );

  ligar(cep: FormControl<string>, pais: FormControl<string>, endereco: GrupoDeEndereco): void {
    cep.valueChanges
      .pipe(
        map(digitosDoCep),
        distinctUntilChanged(),
        tap((digitos) => this.situacaoAtual.set(digitos ? 'buscando' : 'ocioso')),
        switchMap((digitos) => (digitos ? this.cepApi.buscar(digitos) : EMPTY)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((resultado) => this.aplicar(resultado, pais, endereco));
  }

  private aplicar(resultado: ResultadoDeCep, pais: FormControl<string>, endereco: GrupoDeEndereco) {
    this.situacaoAtual.set(resultado.situacao);

    if (resultado.situacao === 'encontrado') {
      endereco.patchValue(resultado.endereco);
      if (!pais.value.trim()) {
        pais.setValue(PAIS_DO_VIACEP);
      }
    } else if (resultado.situacao === 'naoEncontrado') {
      endereco.patchValue(SEM_ENDERECO);
    }
  }
}
