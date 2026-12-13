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
  describe('glissé vers le bas', () => {
    // jsdom n'a pas PointerEvent : un MouseEvent porte les champs lus par le composant.
    function pointer(
      target: Element,
      type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
      y: number,
      time: number,
    ) {
      const event = new MouseEvent(type, { bubbles: true, clientY: y });
      Object.defineProperties(event, {
        pointerId: { value: 1 },
        pointerType: { value: 'touch' },
        timeStamp: { value: time },
      });
      target.dispatchEvent(event);
    }

    const handleOf = (dialog: HTMLDialogElement) => dialog.querySelector('.fd-sheet__handle')!;
    const shift = (dialog: HTMLDialogElement) => dialog.style.getPropertyValue('--_drag');

    /** Un glissé lent et long : 40 px à 1 px/ms vaut 0,04 px/ms, sous le seuil de vitesse. */
    async function pull(
      dialog: HTMLDialogElement,
      from: Element,
      distance: number,
      duration = 1000,
    ) {
      pointer(from, 'pointerdown', 100, 0);
      pointer(from, 'pointermove', 100 + distance / 2, duration / 2);
      pointer(from, 'pointermove', 100 + distance, duration);
      return { release: () => pointer(from, 'pointerup', 100 + distance, duration) };
    }

    it('la feuille suit le pointeur vers le bas, jamais vers le haut', async () => {
      const { fixture, dialog, opener } = await setup();
      await open(fixture, opener);
      const handle = handleOf(dialog);

      pointer(handle, 'pointerdown', 100, 0);
      pointer(handle, 'pointermove', 140, 100);
      expect(shift(dialog)).toBe('40px');
      pointer(handle, 'pointermove', 60, 200);
      expect(shift(dialog)).toBe('0px');
    });

    it("un glissé long ferme par la garde, sur la poignée comme sur l'en-tête", async () => {
      for (const zone of ['.fd-sheet__handle', '.fd-sheet__title']) {
        const { fixture, host, dialog, opener } = await setup();
        const guard = vi.fn(() => true);
        host.guard.set(guard);
        await open(fixture, opener);
        // jsdom ne mesure rien : la hauteur de la feuille vaut 0, le seuil retombe sur 32 px.
        vi.useFakeTimers();
        const { release } = await pull(dialog, dialog.querySelector(zone)!, 200);
        release();
        await vi.advanceTimersByTimeAsync(400);

        expect(guard, zone).toHaveBeenCalledTimes(1);
        expect(host.open(), zone).toBe(false);
        expect(dialog.open, zone).toBe(false);
        expect(shift(dialog), zone).toBe('');
        vi.useRealTimers();
        fixture.destroy();
      }
    });

    it('la garde qui refuse ramène la feuille en place, ouverte', async () => {
      const { fixture, host, dialog, opener } = await setup();
      const guard = vi.fn(() => false);
      host.guard.set(guard);
      await open(fixture, opener);

      const { release } = await pull(dialog, handleOf(dialog), 200);
      expect(shift(dialog)).toBe('200px');
      release();
      await vi.waitFor(() => expect(guard).toHaveBeenCalledTimes(1));
      await vi.waitFor(() => expect(shift(dialog)).toBe(''));

      expect(host.open()).toBe(true);
      expect(dialog.open).toBe(true);
      expect(host.closedCount()).toBe(0);
    });

    it('un glissé trop court ne consulte pas la garde et revient', async () => {
      const { fixture, host, dialog, opener } = await setup();
      const guard = vi.fn(() => true);
      host.guard.set(guard);
      await open(fixture, opener);

      const { release } = await pull(dialog, handleOf(dialog), 10);
      release();
      await fixture.whenStable();

      expect(guard).not.toHaveBeenCalled();
      expect(shift(dialog)).toBe('');
      expect(host.open()).toBe(true);
    });

    it('un geste vif ferme même court', async () => {
      const { fixture, host, dialog, opener } = await setup();
      const guard = vi.fn(() => true);
      host.guard.set(guard);
      await open(fixture, opener);
      const handle = handleOf(dialog);

      vi.useFakeTimers();
      pointer(handle, 'pointerdown', 100, 0);
      pointer(handle, 'pointermove', 140, 50); // 0,8 px/ms
      pointer(handle, 'pointerup', 140, 50);
      await vi.advanceTimersByTimeAsync(400);

      expect(guard).toHaveBeenCalledTimes(1);
      expect(host.open()).toBe(false);
    });

    it('un geste annulé (pointercancel) ne ferme pas', async () => {
      const { fixture, host, dialog, opener } = await setup();
      const guard = vi.fn(() => true);
      host.guard.set(guard);
      await open(fixture, opener);
      const handle = handleOf(dialog);

      await pull(dialog, handle, 300);
      pointer(handle, 'pointercancel', 400, 1000);
      await fixture.whenStable();

      expect(guard).not.toHaveBeenCalled();
      expect(shift(dialog)).toBe('');
      expect(host.open()).toBe(true);
    });

    it('le bouton Fermer ne démarre pas de glissé', async () => {
      const { fixture, dialog, opener, closeButton } = await setup();
      await open(fixture, opener);

      pointer(closeButton, 'pointerdown', 100, 0);
      pointer(closeButton, 'pointermove', 300, 1000);

      expect(shift(dialog)).toBe('');
    });

    it("Échap pendant le glissé ferme, et le relâchement ne rappelle pas la garde d'une feuille fermée", async () => {
      const { fixture, host, dialog, opener } = await setup();
      const guard = vi.fn(() => true);
      host.guard.set(guard);
      await open(fixture, opener);

      vi.useFakeTimers();
      const { release } = await pull(dialog, handleOf(dialog), 200);
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      await vi.advanceTimersByTimeAsync(400);
      expect(host.open()).toBe(false);
      expect(guard).toHaveBeenCalledTimes(1);

      release();
      await vi.advanceTimersByTimeAsync(400);
      expect(guard).toHaveBeenCalledTimes(1);
    });

    it('un glissé court remet la feuille en place par une transition, nettoyée même sans transitionend', async () => {
      const { fixture, dialog, opener } = await setup();
      await open(fixture, opener);

      vi.useFakeTimers();
      const { release } = await pull(dialog, handleOf(dialog), 10);
      release();
      expect(dialog.classList).toContain('is-returning');
      await vi.advanceTimersByTimeAsync(500);
      expect(dialog.classList).not.toContain('is-returning');
    });

    it('en mouvement réduit (suivi nul), le retour en place ne pose ni classe ni écouteur', async () => {
      const { fixture, dialog, opener } = await setup();
      await open(fixture, opener);
      dialog.style.setProperty('--fd-drag-follow', '0');
      const listen = vi.spyOn(dialog, 'addEventListener');

      for (let i = 0; i < 4; i++) {
        const { release } = await pull(dialog, handleOf(dialog), 10);
        release();
      }

      expect(listen.mock.calls.filter(([type]) => type === 'transitionend')).toHaveLength(0);
      expect(dialog.classList).not.toContain('is-returning');
      expect(shift(dialog)).toBe('');
    });

    it('la poignée est décorative : aria-hidden, ni rôle ni tabindex', async () => {
      const { dialog } = await setup();
      const handle = handleOf(dialog);
      expect(handle.getAttribute('aria-hidden')).toBe('true');
      expect(handle.hasAttribute('role')).toBe(false);
      expect(handle.hasAttribute('tabindex')).toBe(false);
    });
  });
});
