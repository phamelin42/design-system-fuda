import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { FdIcon, FdIconName } from '../icon/icon';

/**
 * Entrée d'un `fd-menu` : `<button fdMenuItem (click)="exporter()">Exporter</button>`. Une action qui supprime ou
 * efface prend `destructive` : elle reçoit une icône de corbeille (ou la sienne), un filet qui la sépare des
 * autres et la couleur d'erreur. Le sens ne repose donc jamais sur la couleur seule. Un élément `disabled` ou
 * `aria-disabled="true"` est sauté par les flèches. Jamais avec `fdButton` ni `fdIconButton` sur le même élément
 * (deux composants sur un élément : NG8023).
 */
@Component({
  // Composant posé sur un élément natif (sémantique HTML conservée) : le sélecteur n'est pas un élément fd-.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[fdMenuItem]',
  imports: [FdIcon],
  templateUrl: './menu-item.html',
  styleUrl: './menu-item.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-menu-item',
    '[class.fd-menu-item--destructive]': 'destructive()',
    type: 'button',
    role: 'menuitem',
    // Hors de l'ordre de tabulation : le menu se parcourt aux flèches, Tab le quitte.
    tabindex: '-1',
  },
})
export class FdMenuItem {
  /** Icône avant le libellé. */
  readonly icon = input<FdIconName>();
  readonly destructive = input(false, { transform: booleanAttribute });

  readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly shownIcon = computed<FdIconName | undefined>(
    () => this.icon() ?? (this.destructive() ? 'trash' : undefined),
  );
}
