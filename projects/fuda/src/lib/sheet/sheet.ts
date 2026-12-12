import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FdIconButton } from '../button/icon-button';
import { FdIcon } from '../icon/icon';
import { shouldDismiss } from './sheet-drag';

const LEAVE_DURATION = 300; // marge au-dessus de duration-quick, si animationend n'arrive pas

const SETTLE_FALLBACK = 400; // ms : au-delà de duration-quick, si transitionend n'arrive pas
const DRAG_WINDOW = 100; // ms retenues pour mesurer la vitesse au relâchement

let nextId = 0;

/**
 * Feuille du bas sur `<dialog>` natif (focus piégé, fond inerte et Échap viennent du navigateur) :
 * `<fd-sheet label="Nouvelle tâche" [(open)]="ouverte">…</fd-sheet>`.
 *
 * Échap, le clic sur le fond, le bouton Fermer et le glissé de la poignée ou de l'en-tête vers le bas passent
 * par `canClose` ; fermer par le programme (`open.set(false)`) ne le consulte pas. Si la garde refuse, la
 * feuille revient en place. Le glissé est un confort de pointeur : le clavier et le lecteur d'écran ont Échap
 * et le bouton Fermer, la poignée est décorative. À la fermeture le focus revient à l'élément qui avait le focus
 * à l'ouverture.
 */
@Component({
  selector: 'fd-sheet',
  imports: [FdIcon, FdIconButton],
  templateUrl: './sheet.html',
  styleUrl: './sheet.scss',
  encapsulation: ViewEncapsulation.None,
  // Le clic sur le fond est un confort de pointeur : le clavier a Échap et le bouton Fermer.
  host: { class: 'fd-sheet-host', '(click)': 'onClick($event)' },
})
export class FdSheet {
  readonly open = model(false);
  /** Titre visible, aussi le nom accessible du dialogue. */
  readonly label = input.required<string>();
  readonly closeLabel = input('Fermer');
  /** Garde consultée à chaque tentative de fermeture par l'utilisateur (saisie à confirmer, par exemple). */
  readonly canClose = input<() => boolean | Promise<boolean>>(() => true);
  /** Émis une fois la feuille fermée, quelle qu'en soit la cause. */
  readonly closed = output<void>();

  protected readonly titleId = `fd-sheet-title-${nextId++}`;

  private readonly document = inject(DOCUMENT);
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private shown = false;
  private asking = false;
  private opener: HTMLElement | null = null;
  private cancelLeave: (() => void) | null = null;
  private endSettle: (() => void) | null = null;
  private drag: {
    pointerId: number;
    startY: number;
    distance: number;
    samples: [number, number][];
  } | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.endSettle?.());
    effect(() => {
      const wanted = this.open();
      const dialog = this.dialog()?.nativeElement;
      if (dialog) untracked(() => (wanted ? this.show(dialog) : this.hide(dialog)));
    });
  }

  protected onCancel(event: Event): void {
    // Le navigateur fermerait sans sortie animée et sans garde : on décide nous-mêmes.
    event.preventDefault();
    void this.requestClose();
  }

  protected onClick(event: MouseEvent): void {
    // La feuille n'a ni marge ni bordure : une cible égale au <dialog> est un clic sur le fond.
    if (event.target === this.dialog()?.nativeElement) void this.requestClose();
  }

  /** Fermeture que le navigateur a faite seul (`<form method="dialog">` dans le contenu). */
  protected onNativeClose(): void {
    if (this.open()) this.open.set(false);
  }

  protected onGripDown(event: PointerEvent): void {
    // Souris : bouton principal seulement. Le bouton Fermer (et tout contrôle de l'en-tête) garde son clic.
    if (this.drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
    if ((event.target as Element).closest('button, a, input, select, textarea')) return;
    const dialog = this.dialog()?.nativeElement;
    if (!dialog) return;
    dialog.classList.remove('is-returning');
    this.drag = {
      pointerId: event.pointerId,
      startY: event.clientY,
      distance: 0,
      samples: [[event.timeStamp, event.clientY]],
    };
    // Les mouvements suivants arrivent même hors de la poignée (le doigt descend avec la feuille).
    (event.target as Element).setPointerCapture?.(event.pointerId);
  }

  protected onGripMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    // Fermée pendant le geste (Échap, programme) : plus rien à suivre.
    if (!this.open()) {
      this.drag = null;
      return;
    }
    // Vers le haut, la feuille reste en place : elle ne se tire que vers le bas.
    drag.distance = Math.max(0, event.clientY - drag.startY);
    drag.samples.push([event.timeStamp, event.clientY]);
    while (drag.samples.length > 2 && event.timeStamp - drag.samples[0][0] > DRAG_WINDOW) {
      drag.samples.shift();
    }
    this.dialog()?.nativeElement.style.setProperty('--_drag', `${drag.distance}px`);
  }

  protected async onGripUp(event: PointerEvent): Promise<void> {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this.drag = null;
    // Fermée pendant le geste : la garde ne se consulte pas sur une feuille déjà fermée.
    if (!this.open()) return;
    const dialog = this.dialog()?.nativeElement;
    if (!dialog) return;
    const [t0, y0] = drag.samples[0];
    const elapsed = event.timeStamp - t0;
    const velocity = elapsed > 0 ? (event.clientY - y0) / elapsed : 0;
    const height = dialog.getBoundingClientRect().height;
    if (shouldDismiss(drag.distance, velocity, height) && (await this.tryClose())) return;
    this.settle(dialog);
  }

  protected onGripCancel(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.drag = null;
    const dialog = this.dialog()?.nativeElement;
    if (dialog) this.settle(dialog);
  }

  /** Ramène la feuille en place (garde refusée, glissé trop court ou interrompu). */
  private settle(dialog: HTMLDialogElement): void {
    if (!dialog.style.getPropertyValue('--_drag')) return;
    this.endSettle?.();
    // Mouvement réduit : la feuille n'a pas suivi le pointeur, rien à animer (et aucun `transitionend` ne viendrait).
    if (getComputedStyle(dialog).getPropertyValue('--fd-drag-follow').trim() === '0') {
      dialog.style.removeProperty('--_drag');
      return;
    }
    dialog.classList.add('is-returning');
    dialog.style.removeProperty('--_drag');
    // `transitionend` ne vient pas si la transition est coupée ou interrompue : la minuterie referme la fenêtre.
    const done = () => {
      clearTimeout(timer);
      dialog.removeEventListener('transitionend', done);
      dialog.classList.remove('is-returning');
      this.endSettle = null;
    };
    const timer = setTimeout(done, SETTLE_FALLBACK);
    dialog.addEventListener('transitionend', done);
    this.endSettle = done;
  }

  /** Demande la fermeture à la garde ; rend `true` si la feuille se ferme. */
  private async tryClose(): Promise<boolean> {
    if (this.asking) return false;
    this.asking = true;
    try {
      const allowed = await this.canClose()();
      if (allowed) this.open.set(false);
      return allowed;
    } finally {
      this.asking = false;
    }
  }

  protected async requestClose(): Promise<void> {
    await this.tryClose();
  }

  private show(dialog: HTMLDialogElement): void {
    if (this.cancelLeave) {
      // Rouverte pendant la sortie : on annule la fermeture, la feuille n'a jamais quitté l'écran.
      this.cancelLeave();
      return;
    }
    if (this.shown) return;
    this.shown = true;
    this.opener = this.document.activeElement as HTMLElement | null;
    dialog.showModal();
  }

  private hide(dialog: HTMLDialogElement): void {
    if (!this.shown || this.cancelLeave) return;
    if (!dialog.open) return this.finish();

    dialog.classList.add('is-leaving');
    const done = () => {
      dialog.removeEventListener('animationend', done);
      clearTimeout(timer);
      this.cancelLeave = null;
      dialog.classList.remove('is-leaving');
      dialog.style.removeProperty('--_drag');
      if (dialog.open) dialog.close();
      this.finish();
    };
    this.cancelLeave = () => {
      dialog.removeEventListener('animationend', done);
      clearTimeout(timer);
      this.cancelLeave = null;
      dialog.classList.remove('is-leaving');
      dialog.style.removeProperty('--_drag');
    };
    dialog.addEventListener('animationend', done);
    const timer = setTimeout(done, LEAVE_DURATION);
  }

  private finish(): void {
    this.shown = false;
    const opener = this.opener;
    this.opener = null;
    if (opener?.isConnected) opener.focus();
    this.closed.emit();
  }
}
