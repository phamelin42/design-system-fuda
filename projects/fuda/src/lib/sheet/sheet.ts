import { DOCUMENT } from '@angular/common';
import {
  Component,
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

const LEAVE_DURATION = 300; // marge au-dessus de duration-quick, si animationend n'arrive pas

let nextId = 0;

/**
 * Feuille du bas sur `<dialog>` natif (focus piégé, fond inerte et Échap viennent du navigateur) :
 * `<fd-sheet label="Nouvelle tâche" [(open)]="ouverte">…</fd-sheet>`.
 *
 * Échap, le clic sur le fond et le bouton Fermer passent par `canClose` ; fermer par le programme
 * (`open.set(false)`) ne le consulte pas. À la fermeture le focus revient à l'élément qui avait le focus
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

  constructor() {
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

  protected async requestClose(): Promise<void> {
    if (this.asking) return;
    this.asking = true;
    try {
      if (await this.canClose()()) this.open.set(false);
    } finally {
      this.asking = false;
    }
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
      if (dialog.open) dialog.close();
      this.finish();
    };
    this.cancelLeave = () => {
      dialog.removeEventListener('animationend', done);
      clearTimeout(timer);
      this.cancelLeave = null;
      dialog.classList.remove('is-leaving');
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
