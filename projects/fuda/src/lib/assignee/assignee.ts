import { Component, computed, input, ViewEncapsulation } from '@angular/core';

/**
 * Pastille d'assigné : l'initiale dans un rond, puis le nom écrit (la couleur n'est qu'un renfort : jamais elle
 * seule). Non interactive ; pour un filtre ou un choix, `fd-chip`. `tone` distingue deux personnes côte à côte ;
 * le choix est à l'application (par exemple selon la place de l'habitant dans le logement).
 */
@Component({
  selector: 'fd-assignee',
  templateUrl: './assignee.html',
  styleUrl: './assignee.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'fd-assignee',
    '[class.fd-assignee--asagi]': 'tone() === "asagi"',
  },
})
export class FdAssignee {
  readonly name = input.required<string>();
  readonly tone = input<'fuji' | 'asagi'>('fuji');

  /** Première lettre du nom, majuscule ; « émile » donne « É ». */
  protected readonly initial = computed(
    () => [...this.name().trim()][0]?.toLocaleUpperCase() ?? '',
  );
}
