import { DOCUMENT } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

/**
 * Curseur de réglage posé sur l'`<input type="range">` natif : `<input type="range" fdSlider aria-label="Volume" />`.
 * Le clavier (flèches, Début, Fin, PageHaut, PageBas) et les lecteurs d'écran sont ceux du navigateur ;
 * le nom accessible vient d'un `<label for>` ou d'`aria-label`. Utilisable seul (`[(value)]`) ou avec
 * Signal Forms (`[formField]="form.volume"`).
 */
@Component({
  // Composant posé sur un élément natif (sémantique HTML conservée) : le sélecteur n'est pas un élément fd-.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'input[type=range][fdSlider]',
  template: '',
  styleUrl: './slider.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-slider',
    // min, max et step passent avant value : le navigateur borne la valeur à ceux qu'il connaît déjà.
    '[attr.min]': 'lower()',
    '[attr.max]': 'upper()',
    '[attr.step]': 'step()',
    '[value]': 'value()',
    '[disabled]': 'disabled()',
    '[attr.aria-valuetext]': 'valueText()',
    '[style.--fd-slider-ratio]': 'ratio()',
    '(input)': 'onInput($event)',
    '(blur)': 'touch.emit()',
  },
})
export class FdSlider implements FormValueControl<number> {
  /** Valeur réglée (modèle bidirectionnel, compatible Signal Forms). */
  readonly value = model(0);
  readonly min = input<number | undefined, unknown>(0, { transform: numberAttribute });
  readonly max = input<number | undefined, unknown>(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  /**
   * Unité lue après la valeur (« % », « °C ») : `aria-valuetext` devient « 40 % ». Sans elle, le lecteur
   * d'écran annonce la valeur brute.
   */
  readonly unit = input<string>();

  // Entrée renseignée par la directive de Signal Forms.
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  protected readonly lower = computed(() => this.min() ?? 0);
  protected readonly upper = computed(() => this.max() ?? 100);
  /** Part de la plage déjà parcourue (0 à 1) : la piste se remplit jusqu'au pouce. */
  protected readonly ratio = computed(() => {
    const span = this.upper() - this.lower();
    return span > 0 ? Math.min(1, Math.max(0, (this.value() - this.lower()) / span)) : 0;
  });
  // La langue de la page (`lang` de <html>, lisible aussi en rendu serveur) prime : les applications la
  // posent sans fournir LOCALE_ID, et « 19,5 % » doit s'annoncer avec la virgule en français.
  private readonly locale = inject(DOCUMENT).documentElement.lang || inject(LOCALE_ID);
  private readonly format = new Intl.NumberFormat(this.locale);
  protected readonly valueText = computed(() => {
    const unit = this.unit();
    // Bornée comme `ratio` et comme le navigateur, qui affiche le curseur à la valeur ramenée dans [min, max].
    const shown = Math.min(this.upper(), Math.max(this.lower(), this.value()));
    // Espace insécable : « 40 % » ne se coupe pas en fin de ligne.
    return unit ? `${this.format.format(shown)}\u00A0${unit}` : null;
  });

  protected onInput(event: Event): void {
    this.value.set(Number((event.target as HTMLInputElement).value));
  }
}
