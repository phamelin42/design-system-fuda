import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { FdIcon, FdIconName } from '../icon/icon';

/**
 * Pilule cliquable. Filtre par défaut (`[(selected)]`, bascule) ;
 * avec `removable`, valeur saisie qu'on peut retirer (`(removed)`). Le filtre est un bouton à bascule
 * (`aria-pressed`) : « Les miennes », « Favoris ».
 * Regrouper les chips d'un même ensemble dans un `role="group"` étiqueté.
 */
@Component({
  selector: 'fd-chip',
  imports: [FdIcon],
  templateUrl: './chip.html',
  styleUrl: './chip.scss',
  encapsulation: ViewEncapsulation.None,
  host: { style: 'display: contents' },
})
export class FdChip {
  readonly label = input.required<string>();
  readonly selected = model(false);
  readonly removable = input(false, { transform: booleanAttribute });
  /** Filtre : icône avant le libellé (étoile d'un filtre « favoris »), à la place de la coche d'état actif. */
  readonly icon = input<FdIconName>();
  /** Icône de l'état actif (`star-filled`) ; sans elle, `icon` reste la même. */
  readonly selectedIcon = input<FdIconName>();
  /** Filtre : état actif doux (fond `sakura-soft`, texte `sakura-deep`), pour une rangée de filtres légère. */
  readonly soft = input(false, { transform: booleanAttribute });
  readonly removed = output<void>();

  protected readonly shownIcon = computed(() =>
    this.selected() ? (this.selectedIcon() ?? this.icon()) : this.icon(),
  );

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected remove(): void {
    // Le focus passe au chip voisin avant que celui-ci disparaisse.
    const neighbour = this.host.nextElementSibling ?? this.host.previousElementSibling;
    neighbour?.querySelector<HTMLElement>('.fd-chip__remove')?.focus();
    this.removed.emit();
  }
}
