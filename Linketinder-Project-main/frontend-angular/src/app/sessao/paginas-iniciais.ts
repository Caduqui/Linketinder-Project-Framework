import { TipoUsuario } from '../modelos/sessao';

/**
 *
 * @author Guilherme Lima Conte
 */
export const PAGINA_INICIAL_POR_PERFIL: Readonly<Record<TipoUsuario, string>> = {
  candidato: '/candidato/perfil',
  empresa: '/empresa/perfil',
  recrutador: '/recrutador/vagas',
};
