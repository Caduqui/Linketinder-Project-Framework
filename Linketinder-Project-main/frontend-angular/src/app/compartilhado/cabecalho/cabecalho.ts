import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { TipoUsuario } from '../../modelos/sessao';
import { SessaoService } from '../../sessao/sessao.service';

interface ItemDoMenu {
  rotulo: string;
  rota: string;
}

const MENU_POR_PERFIL: Readonly<Record<TipoUsuario, readonly ItemDoMenu[]>> = {
  candidato: [
    { rotulo: 'Meu perfil', rota: '/candidato/perfil' },
    { rotulo: 'Curtir vagas', rota: '/candidato/vagas' },
    { rotulo: 'Competências', rota: '/candidato/competencias' },
  ],
  empresa: [
    { rotulo: 'Meu perfil', rota: '/empresa/perfil' },
    { rotulo: 'Cadastrar vaga', rota: '/empresa/vagas/nova' },
    { rotulo: 'Recrutadores', rota: '/empresa/recrutadores' },
  ],
  recrutador: [{ rotulo: 'Minhas vagas', rota: '/recrutador/vagas' }],
};

/**
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-cabecalho',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './cabecalho.html',
  styleUrl: './cabecalho.css',
})
export class Cabecalho {
  private readonly router = inject(Router);
  protected readonly sessao = inject(SessaoService);

  protected readonly itensDoMenu = computed(() => {
    const usuario = this.sessao.usuario();
    return usuario ? MENU_POR_PERFIL[usuario.tipo] : [];
  });

  protected sair(): void {
    this.sessao.encerrar();
    this.router.navigateByUrl('/');
  }
}
