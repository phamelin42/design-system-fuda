import { Component, input, ViewEncapsulation } from '@angular/core';

export type FdSkeletonShape = 'line' | 'block' | 'circle';

/**
 * Emplacement gris qui pulse pendant un chargement, à la taille de ce qui arrivera (pas de saut de mise en
 * page) : `<fd-skeleton shape="line" />`. Décoratif : `aria-hidden`. Le conteneur annonce le chargement
 * (`aria-busy="true"` sur la région, ou un texte `fd-sr`). Avec le mouvement réduit, la pulsation s'arrête
 * (réglé une fois pour toutes dans `base.css`) et l'emplacement reste plein.
 */
@Component({
  selector: 'fd-skeleton',
  template: '',
  styleUrl: './skeleton.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': '"fd-skeleton fd-skeleton--" + shape()',
    'aria-hidden': 'true',
  },
})
export class FdSkeleton {
  /** `line` : une ligne de texte ; `block` : une ligne de liste ou une carte (hauteur du contenu réel) ; `circle` : un avatar. */
  readonly shape = input<FdSkeletonShape>('line');
}
