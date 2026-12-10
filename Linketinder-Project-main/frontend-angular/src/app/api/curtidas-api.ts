import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ResultadoDaCurtida } from '../modelos/curtida';
import { ClienteApi } from './cliente-api';

/**
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class CurtidasApi {
  private readonly cliente = inject(ClienteApi);

  curtirVaga(idCandidato: number, idVaga: number): Observable<ResultadoDaCurtida> {
    return this.curtir({ tipo: 'candidato', idCandidato, idVaga });
  }

  curtirCandidatoComoEmpresa(
    idEmpresa: number,
    idCandidato: number,
    idVaga: number,
  ): Observable<ResultadoDaCurtida> {
    return this.curtir({ tipo: 'empresa', idEmpresa, idCandidato, idVaga });
  }

  curtirCandidatoComoRecrutador(
    idRecrutador: number,
    idCandidato: number,
    idVaga: number,
  ): Observable<ResultadoDaCurtida> {
    return this.curtir({ tipo: 'recrutador', idRecrutador, idCandidato, idVaga });
  }

  private curtir(corpo: object): Observable<ResultadoDaCurtida> {
    return this.cliente.post<ResultadoDaCurtida>('curtidas', '/curtidas', corpo);
  }
}
