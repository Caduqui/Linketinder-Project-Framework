import { Routes } from '@angular/router';

import { perfilExigido, somenteDeslogado, tipoDeLoginValido } from './sessao/guards';
import { CadastroCandidato } from './telas/cadastro-candidato/cadastro-candidato';
import { CadastroEmpresa } from './telas/cadastro-empresa/cadastro-empresa';
import { Competencias } from './telas/competencias/competencias';
import { CadastroVaga } from './telas/cadastro-vaga/cadastro-vaga';
import { EmConstrucao } from './telas/em-construcao/em-construcao';
import { PerfilCandidato } from './telas/perfil-candidato/perfil-candidato';
import { FilaDeVagas } from './telas/fila-de-vagas/fila-de-vagas';
import { CandidatosDaVaga } from './telas/candidatos-da-vaga/candidatos-da-vaga';
import { VagasRecrutador } from './telas/vagas-recrutador/vagas-recrutador';
import { Home } from './telas/home/home';
import { Login } from './telas/login/login';

/**
 * Rotas da SPA, cada uma com o guard do perfil que pode abri-la (RN-07). As telas ainda não
 * feitas usam o EmConstrucao até a tarefa delas.
 *
 * @author Guilherme Lima Conte
 */
export const routes: Routes = [
  { path: '', component: Home, canActivate: [somenteDeslogado] },
  { path: 'login/:tipo', component: Login, canActivate: [tipoDeLoginValido, somenteDeslogado] },
  { path: 'cadastro/candidato', component: CadastroCandidato, canActivate: [somenteDeslogado] },
  { path: 'cadastro/empresa', component: CadastroEmpresa, canActivate: [somenteDeslogado] },
  {
    path: 'candidato/competencias',
    component: Competencias,
    canActivate: [perfilExigido('candidato')],
  },
  {
    path: 'candidato/perfil',
    component: PerfilCandidato,
    canActivate: [perfilExigido('candidato')],
  },
  { path: 'candidato/vagas', component: FilaDeVagas, canActivate: [perfilExigido('candidato')] },
  {
    path: 'empresa/perfil',
    // Carregada sob demanda: leva o Chart.js num pedaço separado do bundle inicial.
    loadComponent: () =>
      import('./telas/perfil-empresa/perfil-empresa').then((modulo) => modulo.PerfilEmpresa),
    canActivate: [perfilExigido('empresa')],
  },
  { path: 'empresa/vagas/nova', component: CadastroVaga, canActivate: [perfilExigido('empresa')] },
  {
    path: 'empresa/recrutadores',
    component: EmConstrucao,
    canActivate: [perfilExigido('empresa')],
  },
  {
    path: 'recrutador/vagas',
    component: VagasRecrutador,
    canActivate: [perfilExigido('recrutador')],
  },
  {
    path: 'vagas/:id/candidatos',
    component: CandidatosDaVaga,
    canActivate: [perfilExigido('empresa', 'recrutador')],
  },
  { path: '**', redirectTo: '' },
];
