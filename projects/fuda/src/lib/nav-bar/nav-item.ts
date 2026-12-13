import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import { FdIcon, FdIconName, ICONS } from '../icon/icon';

/**
 * Onglet de `fd-nav-bar` : `<a fdNavItem icon="home" routerLink="/" ariaCurrentWhenActive="page">Accueil</a>`.
 * L'état actif vient de `aria-current="page"`, posé par le consommateur : le style le suit. Si l'icône a une
 * variante pleine (`home` → `home-filled`), l'onglet actif la montre à la place du contour, par le CSS seul :
 * rien à déclarer, et une icône sans variante pleine garde son contour.
 * Les styles sont dans `nav-bar.scss`, chargé avec `fd-nav-bar`.
 */
@Component({
  // Composant posé sur un élément natif (sémantique HTML conservée) : le sélecteur n'est pas un élément fd-.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'a[fdNavItem]',
  imports: [FdIcon],
  templateUrl: './nav-item.html',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fd-nav-item', '[class.fd-nav-item--has-filled]': 'filledIcon() !== null' },
})
export class FdNavItem {
  readonly icon = input.required<FdIconName>();
  /** Variante pleine de l'icône, `null` si elle n'en a pas. */
  protected readonly filledIcon = computed<FdIconName | null>(() => {
    const name = `${this.icon()}-filled`;
    return name in ICONS ? (name as FdIconName) : null;
  });
  /** Nombre affiché en pastille ; rien si 0 ou `null`. */
  readonly badge = input<number | null>(null);
  /** Phrase lue à la place du nombre (« 3 alertes »), le nombre seul étant caché aux lecteurs d'écran. */
  readonly badgeLabel = input<string | null>(null);
}
