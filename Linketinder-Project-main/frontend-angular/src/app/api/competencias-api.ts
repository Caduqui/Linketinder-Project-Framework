import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { Competencia } from '../modelos/competencia';
import { ClienteApi } from './cliente-api';

/**
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class CompetenciasApi {
  private readonly cliente = inject(ClienteApi);

  listar(): Observable<Competencia[]> {
    return this.cliente.get<Competencia[]>('competencias', '/competencias');
  }

  inserir(idCandidato: number, competencias: string[]): Observable<void> {
    return this.cliente
      .post<unknown>('competencias', '/competencias', { idCandidato, competencias })
      .pipe(map(() => undefined));
  }
}
