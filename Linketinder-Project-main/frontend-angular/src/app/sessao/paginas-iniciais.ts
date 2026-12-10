import { TipoUsuario } from '../modelos/sessao';

/**
 * Página para onde cada perfil vai depois do login e quando abre uma rota que não é dele.
 *
 * @author Guilherme Lima Conte
 */
export const PAGINA_INICIAL_POR_PERFIL: Readonly<Record<TipoUsuario, string>> = {
  candidato: '/candidato/perfil',
  empresa: '/empresa/perfil',
  recrutador: '/recrutador/vagas',
};
