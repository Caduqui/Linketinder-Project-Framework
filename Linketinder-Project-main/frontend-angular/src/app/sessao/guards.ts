import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { TIPOS_DE_USUARIO, TipoUsuario } from '../modelos/sessao';
import { PAGINA_INICIAL_POR_PERFIL } from './paginas-iniciais';
import { SessaoService } from './sessao.service';

/**
 *
 * @author Guilherme Lima Conte
 */

export const somenteDeslogado: CanActivateFn = () => {
  const usuario = inject(SessaoService).usuario();
  return usuario ? inject(Router).parseUrl(PAGINA_INICIAL_POR_PERFIL[usuario.tipo]) : true;
};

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

export const tipoDeLoginValido: CanActivateFn = (rota) => {
  const tipo = rota.paramMap.get('tipo');
  return TIPOS_DE_USUARIO.some((valido) => valido === tipo) || inject(Router).parseUrl('/');
};
