import { Injectable, signal } from '@angular/core';

import { TIPOS_DE_USUARIO, TipoUsuario, UsuarioLogado } from '../modelos/sessao';

const CHAVE_USUARIO = 'usuariologado';

/**
 * Guarda quem está logado no sessionStorage, só com tipo, id, nome e, para o recrutador, idEmpresa.
 *
 * @author Guilherme Lima Conte
 */
@Injectable({ providedIn: 'root' })
export class SessaoService {
  private readonly usuarioAtual = signal<UsuarioLogado | null>(this.lerDoStorage());

  readonly usuario = this.usuarioAtual.asReadonly();

  iniciar(usuario: UsuarioLogado): void {
    const reduzido = somenteCamposDaSessao(usuario);
    sessionStorage.setItem(CHAVE_USUARIO, JSON.stringify(reduzido));
    this.usuarioAtual.set(reduzido);
  }

  encerrar(): void {
    sessionStorage.removeItem(CHAVE_USUARIO);
    this.usuarioAtual.set(null);
  }

  usuarioDoTipo<T extends TipoUsuario>(tipo: T): Extract<UsuarioLogado, { tipo: T }> | null {
    const usuario = this.usuarioAtual();
    return usuario?.tipo === tipo ? (usuario as Extract<UsuarioLogado, { tipo: T }>) : null;
  }

  private lerDoStorage(): UsuarioLogado | null {
    const salvo = sessionStorage.getItem(CHAVE_USUARIO);
    if (!salvo) {
      return null;
    }

    try {
      const usuario = JSON.parse(salvo) as UsuarioLogado;
      if (TIPOS_DE_USUARIO.includes(usuario?.tipo)) {
        return somenteCamposDaSessao(usuario);
      }
    } catch {
      // JSON inválido: a sessão é descartada abaixo.
    }

    sessionStorage.removeItem(CHAVE_USUARIO);
    return null;
  }
}

function somenteCamposDaSessao(usuario: UsuarioLogado): UsuarioLogado {
  if (usuario.tipo === 'recrutador') {
    return { tipo: usuario.tipo, id: usuario.id, nome: usuario.nome, idEmpresa: usuario.idEmpresa };
  }
  return { tipo: usuario.tipo, id: usuario.id, nome: usuario.nome };
}
