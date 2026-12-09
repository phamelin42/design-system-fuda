import { Component, ViewEncapsulation } from '@angular/core';

/**
 * Barre de titre d'une page d'app, collée en haut : `slot="start"` (retour), le titre (contenu par défaut,
 * un `<h1>` ou un texte) et `slot="actions"`. Le titre tient sur une ligne et s'ellipse.
 */
@Component({
  selector: 'fd-app-bar',
  templateUrl: './app-bar.html',
  styleUrl: './app-bar.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fd-app-bar' },
})
export class FdAppBar {}
