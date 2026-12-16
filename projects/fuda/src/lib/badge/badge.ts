import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { FdIcon, FdIconName } from '../icon/icon';

export type FdBadgeTone = 'neutral' | 'sakura' | 'asagi' | 'tokiwa' | 'fuji' | 'yamabuki' | 'enji';

/**
 * Pastille courte : `<fd-badge tone="enji" soft icon="warning">En retard</fd-badge>` dit un statut.
 * Posée sur un lien, `<a fdBadge tone="tokiwa" soft icon="share" href>` est la pastille de lien (visuel de 32 px,
 * cible de 48 px) : même forme, même teinte douce, pour qu'un statut, un lien et un assigné se lisent comme une
 * seule famille. Une pastille `fd-badge` n'est jamais cliquable ; pour filtrer, utiliser `fd-chip`.
 */
@Component({
  // `a[fdBadge]` : la pastille de lien garde la sémantique du lien (clavier, ouverture dans un onglet).
  selector: 'fd-badge, a[fdBadge]',
  imports: [FdIcon],
  templateUrl: './badge.html',
  styleUrl: './badge.scss',
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()' },
})
export class FdBadge {
  private readonly isLink =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'A';

  readonly tone = input<FdBadgeTone>('neutral');
  /** Fond `*-soft` et texte de la couleur. */
  readonly soft = input(false, { transform: booleanAttribute });
  /** Icône décorative devant le texte : le statut s'écrit en mots et en pictogramme, jamais en couleur seule. */
  readonly icon = input<FdIconName>();

  protected readonly classes = computed(() => {
    const classes = ['fd-badge'];
    if (this.isLink) classes.push('fd-badge--link');
    if (this.tone() !== 'neutral') classes.push(`fd-badge--${this.tone()}`);
    if (this.soft()) classes.push('fd-badge--soft');
    return classes.join(' ');
  });
}
