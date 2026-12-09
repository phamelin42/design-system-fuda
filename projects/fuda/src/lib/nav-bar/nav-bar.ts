import { Component, computed, input, ViewEncapsulation } from '@angular/core';

export type FdNavBarOrientation = 'bar' | 'rail';

/**
 * Navigation principale d'une app : barre d'onglets fixée en bas (`bar`) ou rail vertical (`rail`, que le
 * consommateur positionne). Elle contient des `a[fdNavItem]` ; la page courante porte `aria-current="page"`.
 */
@Component({
  selector: 'fd-nav-bar',
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.scss',
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()' },
})
export class FdNavBar {
  /** Nom du repère `nav`, lu par les lecteurs d'écran (ex. « Sections »). */
  readonly label = input.required<string>();
  readonly orientation = input<FdNavBarOrientation>('bar');

  protected readonly classes = computed(() =>
    this.orientation() === 'rail' ? 'fd-nav-bar fd-nav-bar--rail' : 'fd-nav-bar',
  );
}
