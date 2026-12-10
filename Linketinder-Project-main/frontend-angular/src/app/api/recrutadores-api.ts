import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { NovoRecrutador, Recrutador } from '../modelos/recrutador';
import { Vaga } from '../modelos/vaga';
import { ClienteApi } from './cliente-api';

/**
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class RecrutadoresApi {
  private readonly cliente = inject(ClienteApi);

  cadastrar(recrutador: NovoRecrutador): Observable<Recrutador> {
    return this.cliente.post<Recrutador>('usuarios', '/recrutadores', recrutador);
  }

  listarDaEmpresa(idEmpresa: number): Observable<Recrutador[]> {
    return this.cliente.get<Recrutador[]>('usuarios', `/recrutadores?idEmpresa=${idEmpresa}`);
  }

  excluir(idRecrutador: number): Observable<void> {
    return this.cliente.delete<void>('usuarios', `/recrutadores/${idRecrutador}`);
  }

  listarVagas(idRecrutador: number): Observable<Vaga[]> {
    return this.cliente.get<Vaga[]>('usuarios', `/recrutadores/${idRecrutador}/vagas`);
  }

  atribuirVaga(idRecrutador: number, idVaga: number): Observable<Vaga[]> {
    return this.cliente.post<Vaga[]>('usuarios', `/recrutadores/${idRecrutador}/vagas`, { idVaga });
  }

  removerVaga(idRecrutador: number, idVaga: number): Observable<void> {
    return this.cliente.delete<void>('usuarios', `/recrutadores/${idRecrutador}/vagas/${idVaga}`);
  }
}
