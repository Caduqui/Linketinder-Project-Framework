import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { Candidato, CandidatoAnonimo, NovoCandidato } from '../modelos/candidato';
import { Empresa, NovaEmpresa } from '../modelos/empresa';
import { Credenciais, UsuarioLogado } from '../modelos/sessao';
import { ClienteApi } from './cliente-api';
import { paraCandidatoAnonimo } from './conversoes';

/**
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class UsuariosApi {
  private readonly cliente = inject(ClienteApi);

  cadastrarCandidato(candidato: NovoCandidato): Observable<Candidato> {
    return this.cliente.post<Candidato>('usuarios', '/candidatos', candidato);
  }

  buscarCandidato(id: number): Observable<Candidato> {
    return this.cliente.get<Candidato>('usuarios', `/candidatos/${id}`);
  }

  listarCandidatosAnonimos(): Observable<CandidatoAnonimo[]> {
    return this.cliente
      .get<Candidato[]>('usuarios', '/candidatos')
      .pipe(map((candidatos) => candidatos.map(paraCandidatoAnonimo)));
  }

  cadastrarEmpresa(empresa: NovaEmpresa): Observable<Empresa> {
    return this.cliente.post<Empresa>('usuarios', '/empresas', empresa);
  }

  entrar(credenciais: Credenciais): Observable<UsuarioLogado> {
    return this.cliente.post<UsuarioLogado>('usuarios', '/login', credenciais);
  }
}
