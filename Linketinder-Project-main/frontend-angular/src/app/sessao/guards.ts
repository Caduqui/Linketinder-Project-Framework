import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { TIPOS_DE_USUARIO, TipoUsuario } from '../modelos/sessao';
import { PAGINA_INICIAL_POR_PERFIL } from './paginas-iniciais';
import { SessaoService } from './sessao.service';

/**
 * Guards de navegação com as regras do navegacao.ts. É conveniência, não segurança: o backend não
 * autentica as requisições.
 *
 * @author Guilherme Lima Conte
 */

/** Rotas de deslogado (home, login, cadastro): quem está logado vai para a página inicial do perfil. */
export const somenteDeslogado: CanActivateFn = () => {
  const usuario = inject(SessaoService).usuario();
  return usuario ? inject(Router).parseUrl(PAGINA_INICIAL_POR_PERFIL[usuario.tipo]) : true;
};

/**
 * Rotas de perfil: sem sessão, vai para o login do primeiro perfil aceito; com outro perfil, vai
 * para a página inicial do perfil logado.
 */
export function perfilExigido(...perfis: [TipoUsuario, ...TipoUsuario[]]): CanActivateFn {
  return () => {
    const usuario = inject(SessaoService).usuario();
    const router = inject(Router);

    if (!usuario) {
      return router.parseUrl(`/login/${perfis[0]}`);
    }
    if (!perfis.includes(usuario.tipo)) {
      return router.parseUrl(PAGINA_INICIAL_POR_PERFIL[usuario.tipo]);
    }
    return true;
  };
}

/** Login: o `:tipo` da rota precisa ser candidato, empresa ou recrutador; senão, vai para a home. */
export const tipoDeLoginValido: CanActivateFn = (rota) => {
  const tipo = rota.paramMap.get('tipo');
  return TIPOS_DE_USUARIO.some((valido) => valido === tipo) || inject(Router).parseUrl('/');
};
