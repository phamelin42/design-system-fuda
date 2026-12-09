import { Component, input, ViewEncapsulation } from '@angular/core';
import { FdIcon, FdIconName } from '../icon/icon';

/**
 * Onglet de `fd-nav-bar` : `<a fdNavItem icon="home" routerLink="/" ariaCurrentWhenActive="page">Accueil</a>`.
 * L'état actif vient de `aria-current="page"`, posé par le consommateur : le style le suit.
 * Les styles sont dans `nav-bar.scss`, chargé avec `fd-nav-bar`.
 */
@Component({
  // Composant posé sur un élément natif (sémantique HTML conservée) : le sélecteur n'est pas un élément fd-.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'a[fdNavItem]',
  imports: [FdIcon],
  templateUrl: './nav-item.html',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fd-nav-item' },
})
export class FdNavItem {
  readonly icon = input.required<FdIconName>();
  /** Nombre affiché en pastille ; rien si 0 ou `null`. */
  readonly badge = input<number | null>(null);
  /** Phrase lue à la place du nombre (« 3 alertes »), le nombre seul étant caché aux lecteurs d'écran. */
  readonly badgeLabel = input<string | null>(null);
}
