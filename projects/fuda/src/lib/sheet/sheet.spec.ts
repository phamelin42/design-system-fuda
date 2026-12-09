import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FdSheet } from './sheet';

type Guard = () => boolean | Promise<boolean>;

@Component({
  imports: [FdSheet],
  template: `
    <button id="opener" type="button">Ouvrir</button>
    <fd-sheet
      label="Nouvelle tâche"
      [(open)]="open"
      [canClose]="guard()"
      (closed)="closedCount.update((n) => n + 1)"
    >
      <input aria-label="Titre" />
    </fd-sheet>
  `,
})
class Host {
  open = signal(false);
  guard = signal<Guard>(() => true);
  closedCount = signal(0);
}

describe('FdSheet', () => {
  // jsdom n'implémente ni showModal ni close : on pose de quoi suivre l'attribut `open`.
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  afterEach(() => vi.useRealTimers());

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      dialog: el.querySelector('dialog') as HTMLDialogElement,
      opener: el.querySelector('#opener') as HTMLButtonElement,
      closeButton: el.querySelector('.fd-sheet__head button') as HTMLButtonElement,
    };
  }

  async function open(fixture: ComponentFixture<Host>, opener: HTMLElement) {
    opener.focus();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
  }

  it('nomme la feuille par son titre', async () => {
    const { dialog } = await setup();
    const title = dialog.querySelector('h2') as HTMLElement;
    expect(title.textContent).toBe('Nouvelle tâche');
    expect(dialog.getAttribute('aria-labelledby')).toBe(title.id);
    expect(dialog.querySelector('button')?.getAttribute('aria-label')).toBe('Fermer');
  });

  it('open à true ouvre le dialogue', async () => {
    const { fixture, dialog, opener } = await setup();
    const showModal = vi.spyOn(dialog, 'showModal');
    expect(dialog.open).toBe(false);

    await open(fixture, opener);

    expect(showModal).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(true);
  });

  it('Échap consulte la garde et reste ouvert quand elle refuse', async () => {
    const { fixture, host, dialog, opener } = await setup();
    const guard = vi.fn(() => false);
    host.guard.set(guard);
    await open(fixture, opener);

    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);

    expect(cancel.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(guard).toHaveBeenCalledTimes(1));
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    expect(dialog.open).toBe(true);
    expect(host.closedCount()).toBe(0);
  });

  it("empêche l'événement natif cancel même quand la garde accepte", async () => {
    const { fixture, dialog, opener } = await setup();
    await open(fixture, opener);

    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);

    // La fermeture passe par la sortie animée, pas par le comportement natif.
    expect(cancel.defaultPrevented).toBe(true);
    expect(dialog.open).toBe(true);
  });

  it('la garde qui accepte ferme, émet une fois et rend le focus', async () => {
    const { fixture, host, dialog, opener, closeButton } = await setup();
    host.guard.set(async () => true);
    await open(fixture, opener);

    vi.useFakeTimers();
    closeButton.click();
    await vi.advanceTimersByTimeAsync(0);
    await fixture.whenStable();
    expect(host.open()).toBe(false);

    await vi.advanceTimersByTimeAsync(400);
    expect(dialog.open).toBe(false);
    expect(host.closedCount()).toBe(1);
    expect(document.activeElement).toBe(opener);
  });

  it('un clic sur le fond consulte la garde, un clic dans la feuille non', async () => {
    const { fixture, host, dialog, opener } = await setup();
    const guard = vi.fn(() => false);
    host.guard.set(guard);
    await open(fixture, opener);

    (dialog.querySelector('input') as HTMLElement).click();
    await fixture.whenStable();
    expect(guard).not.toHaveBeenCalled();

    dialog.click(); // la cible est le <dialog> lui-même : c'est le fond
    await vi.waitFor(() => expect(guard).toHaveBeenCalledTimes(1));
  });

  it('fermer par le programme ne consulte pas la garde', async () => {
    const { fixture, host, dialog, opener } = await setup();
    const guard = vi.fn(() => false);
    host.guard.set(guard);
    await open(fixture, opener);

    vi.useFakeTimers();
    host.open.set(false);
    TestBed.tick(); // sous faux temporisateurs, whenStable() n'aboutirait pas
    await vi.advanceTimersByTimeAsync(400);

    expect(guard).not.toHaveBeenCalled();
    expect(dialog.open).toBe(false);
    expect(host.closedCount()).toBe(1);
    expect(document.activeElement).toBe(opener);
  });

  it('rouvrir pendant la sortie annule la fermeture', async () => {
    const { fixture, host, dialog, opener } = await setup();
    await open(fixture, opener);

    vi.useFakeTimers();
    host.open.set(false);
    TestBed.tick();
    host.open.set(true);
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(400);

    expect(dialog.open).toBe(true);
    expect(host.closedCount()).toBe(0);
  });
});
