import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, timeout } from 'rxjs';

import { environment } from '../../environments/environment';
import { RespostaViaCep, ResultadoDeCep } from '../modelos/endereco';
import { ClienteApi } from './cliente-api';
import { paraResultadoDeCep } from './conversoes';

const TEMPO_LIMITE_EM_MS = 5000;
const INDISPONIVEL: ResultadoDeCep = { situacao: 'indisponivel' };

/**
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class CepApi {
  private readonly cliente = inject(ClienteApi);

  buscar(digitos: string): Observable<ResultadoDeCep> {
    return this.cliente.getExterno<unknown>(`${environment.urlViaCep}/${digitos}/json/`).pipe(
      timeout(TEMPO_LIMITE_EM_MS),
      map((resposta) => (ehObjeto(resposta) ? paraResultadoDeCep(resposta) : INDISPONIVEL)),
      catchError(() => of(INDISPONIVEL)),
    );
  }
}

function ehObjeto(resposta: unknown): resposta is RespostaViaCep {
  return resposta !== null && typeof resposta === 'object' && !Array.isArray(resposta);
}
