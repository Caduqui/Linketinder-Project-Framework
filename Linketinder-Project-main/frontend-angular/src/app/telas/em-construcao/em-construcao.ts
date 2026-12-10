import { Component } from '@angular/core';

/**
 * Tela provisória das rotas cujas telas ainda não foram feitas. Cada tarefa do plano troca a rota
 * pela tela de verdade, e este componente sai na última tela (tarefa 15).
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-em-construcao',
  template: `<p class="alternar-acesso">Esta tela ainda está em construção.</p>`,
})
export class EmConstrucao {}
