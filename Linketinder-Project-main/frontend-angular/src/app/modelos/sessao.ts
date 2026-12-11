export type TipoUsuario = 'candidato' | 'empresa' | 'recrutador';

export const TIPOS_DE_USUARIO: readonly TipoUsuario[] = ['candidato', 'empresa', 'recrutador'];

export interface Credenciais {
  tipo: TipoUsuario;
  email: string;
  senha: string;
}

interface DadosDoUsuarioLogado {
  id: number;
  nome: string;
}

export interface CandidatoLogado extends DadosDoUsuarioLogado {
  tipo: 'candidato';
}

export interface EmpresaLogada extends DadosDoUsuarioLogado {
  tipo: 'empresa';
}

export interface RecrutadorLogado extends DadosDoUsuarioLogado {
  tipo: 'recrutador';
  idEmpresa: number;
}

export type UsuarioLogado = CandidatoLogado | EmpresaLogada | RecrutadorLogado;
