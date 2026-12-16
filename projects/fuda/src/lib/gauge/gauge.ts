import { Component, computed, input, numberAttribute, ViewEncapsulation } from '@angular/core';

const ratioOf = (value: number, min: number, max: number): number =>
  max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;

/**
 * Jauge d'une mesure vers un but, d'un coup d'œil : la température d'une pièce vers sa consigne. Une barre `mizu`
 * (la valeur) et un repère (`target`) sur une échelle de `min` à `max`. Pour « vers la consigne », `max` vaut la
 * consigne et le repère est en bout de barre ; pour « autour de la consigne », une échelle plus large la place au
 * milieu. Pas de valeur affichée : l'application l'écrit en grand à côté. La jauge est une image pour les lecteurs
 * d'écran : `label` dit tout (« 19,5 ℃ sur 21 ℃ demandés »). Pour une durée, voir `fd-progress`.
 */
@Component({
  selector: 'fd-gauge',
  templateUrl: './gauge.html',
  styleUrl: './gauge.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-gauge',
    role: 'img',
    '[attr.aria-label]': 'label()',
  },
})
export class FdGauge {
  readonly value = input.required<number>();
  /** But à atteindre (repère) ; sans lui, une simple barre. */
  readonly target = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => {
      const n = numberAttribute(v);
      return Number.isNaN(n) ? undefined : n;
    },
  });
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  /** Phrase complète lue par le lecteur d'écran, valeur et but compris. */
  readonly label = input.required<string>();

  /** Parts de l'échelle, en pourcentage : bornées, jamais hors de la piste. */
  protected readonly valuePercent = computed(
    () => ratioOf(this.value(), this.min(), this.max()) * 100,
  );
  protected readonly targetPercent = computed(() => {
    const target = this.target();
    return target === undefined ? null : ratioOf(target, this.min(), this.max()) * 100;
  });
}
