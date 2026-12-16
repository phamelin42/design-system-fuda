import { Component, input, ViewEncapsulation } from '@angular/core';

/**
 * Bouton flottant d'une action principale : `<button fdFab label="Ajouter un todo"><svg fdIcon="plus" /></button>`.
 * Le `label` devient le nom accessible. Posé en bas à droite ; avec une barre d'onglets, le consommateur règle
 * `--fd-fab-offset` à la hauteur de celle-ci. Pour que la fin d'une liste (et le chevron de sa dernière ligne)
 * puisse défiler au-dessus du bouton, le conteneur de la page prend la classe `fd-fab-clearance`.
 */
@Component({
  // Composant posé sur un élément natif (sémantique HTML conservée) : le sélecteur n'est pas un élément fd-.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[fdFab]',
  templateUrl: './fab.html',
  styleUrl: './fab.scss',
  encapsulation: ViewEncapsulation.None,
  // `type` statique : un type posé par le consommateur sur l'élément l'emporte.
  host: { class: 'fd-fab', type: 'button', '[attr.aria-label]': 'label()' },
})
export class FdFab {
  readonly label = input.required<string>();
}
