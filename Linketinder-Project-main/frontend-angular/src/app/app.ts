import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Cabecalho } from './compartilhado/cabecalho/cabecalho';
import { Mensagem } from './compartilhado/mensagem/mensagem';

/**
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Cabecalho, Mensagem],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
