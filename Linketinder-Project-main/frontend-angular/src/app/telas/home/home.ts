import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Home: escolha entre candidato, empresa e recrutador (RN-10).
 *
 * @author Guilherme Lima Conte
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
