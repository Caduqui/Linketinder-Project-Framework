import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { NovaVaga, Vaga, VagaParaCandidato } from '../modelos/vaga';
import { ClienteApi } from './cliente-api';
import { paraVagaParaCandidato } from './conversoes';

/**
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class VagasApi {
  private readonly cliente = inject(ClienteApi);

  cadastrar(vaga: NovaVaga): Observable<Vaga> {
    return this.cliente.post<Vaga>('vagas', '/vagas', vaga);
  }

  listarParaCandidato(): Observable<VagaParaCandidato[]> {
    return this.cliente
      .get<Vaga[]>('vagas', '/vagas')
      .pipe(map((vagas) => vagas.map(paraVagaParaCandidato)));
  }

  listarDaEmpresa(idEmpresa: number): Observable<Vaga[]> {
    return this.cliente.get<Vaga[]>('vagas', `/vagas?idEmpresa=${idEmpresa}`);
  }
}
