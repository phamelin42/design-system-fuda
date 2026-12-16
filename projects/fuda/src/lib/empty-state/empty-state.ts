import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import { EMBLEM_NAMES, FdEmblem, FdEmblemName } from '../emblem/emblem';

/** Illustration d'un état vide : un des dix emblèmes, ou `hana`, la fleur rose seule (plus légère, sans disque). */
export type FdEmptyStateArt = FdEmblemName | 'hana';

/**
 * Écran vide qui invite à agir : une illustration, une phrase, un seul bouton. Le bouton est facultatif : projeté
 * avec `slot="action"` (ou sans emplacement, comme avant), son conteneur disparaît quand il n'y en a pas.
 */
@Component({
  selector: 'fd-empty-state',
  imports: [FdEmblem],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fd-empty' },
})
export class FdEmptyState {
  /** Ce qui manque, sans reproche. */
  readonly title = input.required<string>();
  /** Ce que l'utilisateur gagne à agir. */
  readonly text = input<string>();
  /** Illustration décorative (`aria-hidden`) : un emblème, ou `hana` (la fleur). */
  readonly emblem = input<FdEmptyStateArt>('tsubame');

  /** Le nom d'emblème, ou `null` quand l'illustration est la fleur. */
  protected readonly emblemName = computed<FdEmblemName | null>(() => {
    const art = this.emblem();
    return art === 'hana' ? null : EMBLEM_NAMES.includes(art) ? art : 'tsubame';
  });
}
