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
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
export class FdSegmented implements FormValueControl<string> {
  readonly value = model('');

  /** Ce que la personne règle (« Mode »), lu comme nom du groupe : le contrôle n'affiche pas de légende. */
  readonly legend = input.required<string>();
  readonly options = input.required<readonly FdSegmentedOption[]>();

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  protected readonly groupName = `fd-segmented-${nextId++}`;
}
