import {
  booleanAttribute,
  Component,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { FdIcon, FdIconName } from '../icon/icon';

export type FdSectionTone = 'sakura' | 'yamabuki' | 'tokiwa' | 'asagi' | 'enji' | 'fuji';
export type FdSectionLevel = 2 | 3 | 4 | 5 | 6;

let nextId = 0;

/**
 * Carte de section : un en-tête teinté (icône, titre, compteur, action) au-dessus d'un contenu, pour regrouper
 * ce qui va ensemble sur une page : `<section fdSection heading="Todos" tone="sakura" icon="checklist" [count]="5">`.
 *
 * Emplacements : `slot="action"` (un lien `a[fdLink]` ou un bouton `ghost`, à droite de l'en-tête) et le contenu
 * par défaut. Le corps n'a pas de marge : des lignes pleine largeur (`.fd-row`) s'y empilent ; `padded` en ajoute
 * pour un texte libre. La teinte n'est jamais seule à porter un sens : le titre l'écrit.
 */
@Component({
  // Composant posé sur un élément natif (sémantique HTML conservée) : le sélecteur n'est pas un élément fd-.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'section[fdSection]',
  imports: [FdIcon],
  templateUrl: './section.html',
  styleUrl: './section.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-section',
    '[class]': '"fd-section--" + tone()',
    '[attr.aria-labelledby]': 'titleId',
  },
})
export class FdSection {
  /**
   * Texte du titre : il nomme aussi la région pour les lecteurs d'écran. Pas `title` : sur un `<section>` natif,
   * un `title="…"` statique resterait en attribut DOM (infobulle sur toute la carte, description en doublon).
   */
  readonly heading = input.required<string>();
  /** Teinte de l'en-tête (fond doux, icône de la couleur forte). */
  readonly tone = input<FdSectionTone>('sakura');
  /** Icône décorative devant le titre. */
  readonly icon = input<FdIconName>();
  /** Niveau du titre (`h2` par défaut) : à régler pour ne sauter aucun niveau. */
  readonly level = input<FdSectionLevel, FdSectionLevel | `${FdSectionLevel}`>(2, {
    transform: (value) => Number(value) as FdSectionLevel,
  });
  /** Nombre d'éléments, en pastille à droite du titre. */
  readonly count = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: (value) => {
      const count = numberAttribute(value, NaN);
      return Number.isNaN(count) ? undefined : count;
    },
  });
  /** Phrase lue à la place du chiffre (« 5 todos ») ; sans elle le chiffre est lu seul. */
  readonly countLabel = input<string>();
  /** Marge intérieure du corps, pour un texte libre. */
  readonly padded = input(false, { transform: booleanAttribute });

  protected readonly titleId = `fd-section-title-${nextId++}`;
}
