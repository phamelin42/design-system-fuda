import { DOCUMENT } from '@angular/common';
import {
  Component,
  contentChildren,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FdIconButton } from '../button/icon-button';
import { FdIcon } from '../icon/icon';
import { FdMenuItem } from './menu-item';

let nextId = 0;

/** Marge minimale entre le menu et le bord de l'écran, et écart avec son déclencheur. */
const EDGE = 8;
const GAP = 4;

/**
 * Menu d'actions « ⋮ » (Exporter, Supprimer le message…) : un bouton déclencheur et un panneau sur l'API
 * `popover` native, sans CDK (le bundle initial n'en paie rien). Le navigateur porte la couche supérieure, la
 * fermeture à Échap et au clic dehors ; Fuda ajoute le rôle `menu`, les flèches (qui bouclent), Début, Fin,
 * Tab qui ferme et passe à l'élément suivant, et le retour du focus au déclencheur.
 *
 * ```html
 * <fd-menu label="Plus d’actions">
 *   <button fdMenuItem (click)="exporter()">Exporter</button>
 *   <button fdMenuItem destructive (click)="supprimer()">Supprimer</button>
 * </fd-menu>
 * ```
 *
 * Le panneau se place sous le déclencheur (au-dessus s'il manque de place) à l'ouverture ; il se ferme si la
 * page défile ou change de taille, plutôt que de rester planté à l'ancienne position.
 */
@Component({
  selector: 'fd-menu',
  imports: [FdIconButton, FdIcon],
  templateUrl: './menu.html',
  styleUrl: './menu.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fd-menu' },
})
export class FdMenu {
  /** Nom accessible du déclencheur (« Plus d’actions »), repris par son infobulle. */
  readonly label = input.required<string>();
  /** Trois points à la verticale (défaut) ou à l'horizontale. */
  readonly icon = input<'more-vertical' | 'more'>('more-vertical');
  /** Bord du déclencheur sur lequel le panneau s'aligne. */
  readonly align = input<'end' | 'start'>('end');

  protected readonly open = signal(false);
  protected readonly panelId = `fd-menu-${nextId++}`;

  private readonly items = contentChildren(FdMenuItem, { descendants: true });
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly document = inject(DOCUMENT);
  private readonly cleanups: (() => void)[] = [];
  /** Le panneau était ouvert à l'appui sur le déclencheur : le clic qui suit le ferme, il ne le rouvre pas. */
  private openAtPress = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopWatching());
  }

  protected onPress(): void {
    this.openAtPress = this.isOpen();
  }

  protected onTriggerClick(): void {
    // Un clic sur le déclencheur est « dehors » pour le panneau : le navigateur l'a déjà refermé à l'appui.
    const wasOpen = this.openAtPress;
    this.openAtPress = false;
    if (!wasOpen) this.show('first');
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.show(event.key === 'ArrowDown' ? 'first' : 'last');
  }

  protected onToggle(event: Event): void {
    const opened = (event as ToggleEvent).newState === 'open';
    this.open.set(opened);
    if (opened) return;
    this.stopWatching();
    // Échap, clic dehors ou action choisie : le focus revient au déclencheur, sauf s'il est déjà allé
    // ailleurs (un autre menu, un dialogue ouvert par l'action, le champ cliqué).
    const active = this.document.activeElement;
    if (!active || active === this.document.body || this.panel().nativeElement.contains(active)) {
      this.trigger().focus();
    }
  }

  protected onPanelClick(event: Event): void {
    if ((event.target as Element).closest('[role="menuitem"]')) this.close();
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Tab':
        // Ferme et laisse Tab continuer depuis le déclencheur : le focus passe à l'élément qui le suit.
        this.close();
        this.trigger().focus();
        return;
      case 'ArrowDown':
        this.move(1);
        break;
      case 'ArrowUp':
        this.move(-1);
        break;
      case 'Home':
        this.focusAt(0);
        break;
      case 'End':
        this.focusAt(-1);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** Le bouton déclencheur : lu dans le DOM, `viewChild` sur un `button[fdIconButton]` rendant le composant. */
  private trigger(): HTMLElement {
    return this.host.querySelector<HTMLElement>(':scope > .fd-menu__trigger')!;
  }

  private isOpen(): boolean {
    return this.panel().nativeElement.matches(':popover-open');
  }

  private show(first: 'first' | 'last'): void {
    const panel = this.panel().nativeElement;
    // Navigateur sans l'API popover : le menu reste fermé plutôt que de s'afficher au milieu de la page.
    if (typeof panel.showPopover !== 'function' || this.isOpen()) return;
    panel.showPopover();
    this.open.set(true);
    // Placé avant le premier rendu : showPopover est synchrone, la mise en page se lit tout de suite.
    this.place();
    this.watch();
    if (this.enabledItems().length) this.focusAt(first === 'first' ? 0 : -1);
    else panel.focus();
  }

  private close(): void {
    const panel = this.panel().nativeElement;
    if (this.isOpen()) panel.hidePopover();
  }

  /** Les éléments qu'on peut atteindre : un `disabled` n'a pas le focus, un `aria-disabled` n'agit pas. */
  private enabledItems() {
    return this.items().filter(
      (item) =>
        !(item.element as HTMLButtonElement).disabled &&
        item.element.getAttribute('aria-disabled') !== 'true',
    );
  }

  private focusAt(index: number): void {
    this.enabledItems().at(index)?.element.focus();
  }

  private move(step: 1 | -1): void {
    const items = this.enabledItems();
    if (!items.length) return;
    const current = items.findIndex((item) => item.element === this.document.activeElement);
    // Aucun élément actif (focus sur le panneau) : « suivant » vise le premier, « précédent » le dernier.
    const next = current === -1 ? (step === 1 ? 0 : items.length - 1) : current + step;
    items.at(next % items.length)?.element.focus();
  }

  private place(): void {
    const view = this.document.defaultView;
    if (!view) return;
    const panel = this.panel().nativeElement;
    const anchor = this.trigger().getBoundingClientRect();
    // Après `max-inline-size` : la largeur lue est celle qui sera affichée.
    panel.style.maxInlineSize = `${this.document.documentElement.clientWidth - 2 * EDGE}px`;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const viewportWidth = this.document.documentElement.clientWidth;

    const wanted = this.align() === 'end' ? anchor.right - width : anchor.left;
    const left = Math.max(EDGE, Math.min(wanted, viewportWidth - width - EDGE));
    const below = anchor.bottom + GAP;
    const above = anchor.top - GAP - height;
    const top = below + height > view.innerHeight - EDGE && above >= EDGE ? above : below;
    panel.style.left = `${left}px`;
    panel.style.top = `${Math.max(EDGE, top)}px`;
  }

  /** Un panneau posé à l'ancienne position n'a plus de sens après un défilement ou un redimensionnement. */
  private watch(): void {
    const view = this.document.defaultView;
    if (!view) return;
    const panel = this.panel().nativeElement;
    const onScroll = (event: Event) => {
      if (!panel.contains(event.target as Node)) this.close();
    };
    // Seule la largeur compte : la barre d'URL mobile et le clavier virtuel ne changent que la hauteur.
    let width = view.innerWidth;
    const onResize = () => {
      if (view.innerWidth === width) return;
      width = view.innerWidth;
      this.close();
    };
    view.addEventListener('scroll', onScroll, { capture: true, passive: true });
    view.addEventListener('resize', onResize);
    this.cleanups.push(
      () => view.removeEventListener('scroll', onScroll, { capture: true }),
      () => view.removeEventListener('resize', onResize),
    );
  }

  private stopWatching(): void {
    for (const cleanup of this.cleanups.splice(0)) cleanup();
  }
}
