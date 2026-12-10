import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { Microsservico } from '../../environments/configuracao-de-ambiente';
import { ErroApi } from './erro-api';

type MetodoHttp = 'GET' | 'POST' | 'DELETE';

/**
 * Único ponto do frontend que usa o HttpClient: monta a URL de cada MS e traduz as falhas.
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class ClienteApi {
  private readonly http = inject(HttpClient);

  get<T>(servico: Microsservico, caminho: string): Observable<T> {
    return this.requisitar<T>(servico, 'GET', caminho);
  }

  post<T>(servico: Microsservico, caminho: string, corpo: unknown): Observable<T> {
    return this.requisitar<T>(servico, 'POST', caminho, corpo);
  }

  delete<T>(servico: Microsservico, caminho: string): Observable<T> {
    return this.requisitar<T>(servico, 'DELETE', caminho);
  }

  private requisitar<T>(
    servico: Microsservico,
    metodo: MetodoHttp,
    caminho: string,
    corpo?: unknown,
  ): Observable<T> {
    return this.http
      .request<T>(metodo, `${environment.urls[servico]}${caminho}`, { body: corpo })
      .pipe(catchError((erro: HttpErrorResponse) => throwError(() => traduzirErro(erro, servico))));
  }
}

function traduzirErro(erro: HttpErrorResponse, servico: Microsservico): ErroApi {
  if (erro.status === 0) {
    const nomeDoServico = environment.nomesDosServicos[servico];
    return new ErroApi(
      0,
      `Não foi possível conectar ao ${nomeDoServico}. Verifique se ele está no ar.`,
    );
  }

  return new ErroApi(
    erro.status,
    extrairMensagem(erro.error) ?? `Erro inesperado do servidor (HTTP ${erro.status})`,
  );
}

function extrairMensagem(corpo: unknown): string | null {
  if (
    corpo !== null &&
    typeof corpo === 'object' &&
    'erro' in corpo &&
    typeof corpo.erro === 'string'
  ) {
    return corpo.erro;
  }

  return null;
}
