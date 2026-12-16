import {
  booleanAttribute,
  Component,
  input,
  model,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

export interface FdSegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
}

let nextId = 0;

/**
 * Choix unique en segments (mode d'un chauffage, filtre « Toutes / Les miennes »), pour deux à quatre options
 * courtes ; au-delà, `fd-select`. Posé sur de vrais `<input type="radio">` : groupe radio, flèches (qui
 * choisissent et bouclent), Tab qui entre et sort du groupe, sont ceux du navigateur.
 */
@Component({
  selector: 'fd-segmented',
  templateUrl: './segmented.html',
  styleUrl: './segmented.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-segmented',
    role: 'radiogroup',
    '[attr.aria-label]': 'legend()',
    '[attr.aria-disabled]': 'disabled() || ariaDisabled() || null',
  },
})
export class FdSegmented implements FormValueControl<string> {
  readonly value = model('');

  /** Ce que la personne règle (« Mode »), lu comme nom du groupe : le contrôle n'affiche pas de légende. */
  readonly legend = input.required<string>();
  readonly options = input.required<readonly FdSegmentedOption[]>();

  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * Désactivé mais focalisable : `aria-disabled="true"` sur chaque radio, grisé comme `disabled`, clic, Espace et
   * flèches sans effet. Préférable à `disabled`, qui sort les radios de l'ordre de tabulation (le lecteur d'écran
   * ne les trouve plus). Une option `disabled` reste `disabled`.
   */
  readonly ariaDisabled = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  protected readonly groupName = `fd-segmented-${nextId++}`;

  /** Annule le choix natif (clic, Espace) : le navigateur rend alors la case cochée d'avant, sans `change`. */
  protected onClick(event: Event): void {
    if (this.ariaDisabled()) event.preventDefault();
  }

  /** Les flèches déplaceraient la coche (donc la valeur) sans passer par un clic annulable partout. */
  protected onKeydown(event: KeyboardEvent): void {
    if (this.ariaDisabled() && event.key.startsWith('Arrow')) event.preventDefault();
  }
}
