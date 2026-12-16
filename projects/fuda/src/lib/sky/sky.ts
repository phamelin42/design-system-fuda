import { Component, ViewEncapsulation } from '@angular/core';

/**
 * Bandeau « ciel » d'un en-tête de page, sur le modèle du ciel de `fd-card` : un aplat `--sky` (rose en Jour,
 * rose profond en Nuit), deux nuages aux couleurs de la page et une fleur de décor. Le contenu est projeté
 * (un titre, une date, des pastilles) ; la fleur est `aria-hidden`.
 *
 * Les nuages prennent `--fd-sky-ground` (par défaut `surface`) : à régler si le bandeau n'est pas posé sur le fond de page.
 */
@Component({
  selector: 'fd-sky',
  templateUrl: './sky.html',
  styleUrl: './sky.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fd-sky' },
})
export class FdSky {}
