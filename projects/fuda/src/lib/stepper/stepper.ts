import { DOCUMENT } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  effect,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { FdIcon } from '../icon/icon';

let nextId = 0;

/** Une borne absente (`undefined`, `null`, texte illisible) ne borne pas. */
const bound = (value: unknown): number | undefined => {
  const n = numberAttribute(value);
  return Number.isNaN(n) ? undefined : n;
};

/**
 * Réglage d'une valeur par pas, compact : « − 21 ℃ + ». Deux boutons de 48 px autour de la valeur ; la valeur
 * est annoncée à chaque changement (`<output>`, région `status`). Les flèches haut et bas pas à pas la changent
 * aussi quand le focus est dans le groupe. Une borne atteinte grise le bouton (`aria-disabled`, qui garde le
 * focus : un `disabled` le ferait disparaître au moment où l'on appuie sur le dernier pas).
 * Utilisable seul (`[(value)]`) ou avec Signal Forms (`[formField]`).
 */
@Component({
  selector: 'fd-stepper',
  imports: [FdIcon],
  templateUrl: './stepper.html',
  styleUrl: './stepper.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-stepper',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[attr.aria-disabled]': 'disabled() || null',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusout($event)',
  },
})
export class FdStepper implements FormValueControl<number> {
  readonly value = model(0);

  /** Ce que la valeur règle (« Consigne ») : nom du groupe. */
  readonly label = input.required<string>();
  readonly step = input(1, { transform: numberAttribute });
  readonly min = input<number | undefined, unknown>(undefined, { transform: bound });
  readonly max = input<number | undefined, unknown>(undefined, { transform: bound });
  /**
   * Décimales affichées au minimum. Par défaut celles de `step` (0,5 donne « 21,0 »). À `0`, « 21 » et « 21,5 » :
   * une valeur entière s'écrit sans décimale, les autres gardent celles du pas.
   */
  readonly minFractionDigits = input<number | undefined, unknown>(undefined, {
    transform: bound,
  });
  /** Lue et affichée après la valeur (« ℃ »). */
  readonly unit = input<string>();
  /** Noms des boutons (la langue de l'application, pas celle de la bibliothèque). */
  readonly decreaseLabel = input('Diminuer');
  readonly increaseLabel = input('Augmenter');

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  protected readonly valueId = `fd-stepper-value-${nextId++}`;

  constructor() {
    // Une valeur de départ hors bornes (donnée enregistrée avant un changement de bornes) revient dans les bornes.
    effect(() => {
      const min = this.min();
      const max = this.max();
      const value = this.value();
      const clamped = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));
      if (clamped !== value) this.value.set(clamped);
    });
  }

  protected readonly canDecrease = computed(() => {
    const min = this.min();
    return !this.disabled() && (min === undefined || this.value() > min);
  });
  protected readonly canIncrease = computed(() => {
    const max = this.max();
    return !this.disabled() && (max === undefined || this.value() < max);
  });

  // La langue de la page prime sur LOCALE_ID (voir `fd-slider`) : « 21,5 » avec la virgule en français.
  private readonly locale = inject(DOCUMENT).documentElement.lang || inject(LOCALE_ID);
  /** Décimales du pas : 0,5 donne « 21,0 » et « 21,5 », jamais « 21 » puis « 21,5 ». */
  private readonly decimals = computed(() => {
    const [, fraction = ''] = String(this.step()).split('.');
    return fraction.length;
  });
  protected readonly shown = computed(() => {
    const digits = this.decimals();
    const minimum = Math.min(this.minFractionDigits() ?? digits, 20);
    const text = new Intl.NumberFormat(this.locale, {
      minimumFractionDigits: Math.max(0, minimum),
      maximumFractionDigits: Math.max(digits, minimum, 0),
    }).format(this.value());
    const unit = this.unit();
    // Espace insécable : « 21 ℃ » ne se coupe pas en fin de ligne.
    return unit ? `${text}\u00A0${unit}` : text;
  });

  protected move(direction: 1 | -1): void {
    if (direction === 1 ? !this.canIncrease() : !this.canDecrease()) return;
    // Arrondi au pas : 0,1 + 0,2 ne doit pas donner 0,30000000000000004.
    const raw = Number((this.value() + direction * this.step()).toFixed(this.decimals() + 6));
    const min = this.min();
    const max = this.max();
    this.value.set(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, raw)));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    this.move(event.key === 'ArrowUp' ? 1 : -1);
  }

  /** `touch` quand le focus quitte le groupe, pas à chaque passage d'un bouton à l'autre. */
  protected onFocusout(event: FocusEvent): void {
    const host = event.currentTarget as HTMLElement;
    if (!host.contains(event.relatedTarget as Node | null)) this.touch.emit();
  }
}
