import { Component, ViewEncapsulation } from '@angular/core';

/**
 * Barre de titre d'une page d'app, collée en haut : `slot="start"` (retour), le titre (contenu par défaut,
 * un `<h1>` ou un texte) et `slot="actions"`. Le titre passe à la ligne entre les mots, deux lignes au plus (« … » au-delà), et la barre grandit avec le texte ; faute de place, les actions passent sur une seconde ligne.
 */
@Component({
  selector: 'fd-app-bar',
  templateUrl: './app-bar.html',
  styleUrl: './app-bar.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fd-app-bar' },
})
export class FdAppBar {}
