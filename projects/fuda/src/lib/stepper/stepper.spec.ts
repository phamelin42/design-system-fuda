import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, max, min } from '@angular/forms/signals';
import { FdStepper } from './stepper';

@Component({
  imports: [FdStepper],
  template: `<fd-stepper
    label="Consigne"
    unit="℃"
    [min]="min()"
    [max]="max()"
    [step]="step()"
    [minFractionDigits]="minFractionDigits()"
    [disabled]="disabled()"
    [(value)]="target"
    (touch)="touched = touched + 1"
  />`,
})
class Standalone {
  target = signal(21);
  min = signal<number | undefined>(5);
  max = signal<number | undefined>(30);
  step = signal(1);
  minFractionDigits = signal<number | undefined>(undefined);
  disabled = signal(false);
  touched = 0;
}

@Component({
  imports: [FdStepper, FormField],
  template: `<fd-stepper label="Consigne" [formField]="room.target" />`,
})
class WithSignalForms {
  model = signal({ target: 20 });
  room = form(this.model, (path) => {
    min(path.target, 5);
    max(path.target, 30);
  });
}

function setup() {
  const fixture = TestBed.createComponent(Standalone);
  const el = fixture.nativeElement as HTMLElement;
  const [minus, plus] = Array.from(el.querySelectorAll<HTMLButtonElement>('button'));
  const value = () => el.querySelector('output')!.textContent;
  return { fixture, host: fixture.componentInstance, el, minus, plus, value };
}

describe('FdStepper', () => {
  it('est un groupe nommé par son libellé, avec deux boutons et la valeur annoncée', async () => {
    const { fixture, el, minus, plus } = setup();
    await fixture.whenStable();
    const group = el.querySelector('fd-stepper')!;

    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Consigne');
    expect(minus.getAttribute('aria-label')).toBe('Diminuer');
    expect(plus.getAttribute('aria-label')).toBe('Augmenter');
    // <output> est une région `status` : chaque nouvelle valeur est annoncée.
    expect(el.querySelector('output')!.textContent).toBe('21 ℃');
  });

  it('un pas, dans un sens puis dans l’autre', async () => {
    const { fixture, host, minus, plus } = setup();
    await fixture.whenStable();

    plus.click();
    plus.click();
    minus.click();
    await fixture.whenStable();

    expect(host.target()).toBe(22);
  });

  it('ne dépasse jamais les bornes, et grise le bouton sans lui retirer le focus', async () => {
    const { fixture, host, minus, plus } = setup();
    host.target.set(29);
    await fixture.whenStable();

    plus.click();
    plus.click();
    await fixture.whenStable();
    expect(host.target()).toBe(30);
    expect(plus.getAttribute('aria-disabled')).toBe('true');
    expect(plus.disabled).toBe(false);
    expect(minus.getAttribute('aria-disabled')).toBeNull();

    host.target.set(5);
    await fixture.whenStable();
    minus.click();
    await fixture.whenStable();
    expect(host.target()).toBe(5);
    expect(minus.getAttribute('aria-disabled')).toBe('true');
  });

  it('ramène une valeur hors bornes dans les bornes, au départ comme quand les bornes changent', async () => {
    const { fixture, host } = setup();
    host.target.set(40);
    await fixture.whenStable();
    expect(host.target()).toBe(30);

    host.target.set(-3);
    await fixture.whenStable();
    expect(host.target()).toBe(5);

    host.max.set(12);
    host.target.set(20);
    await fixture.whenStable();
    expect(host.target()).toBe(12);
  });

  it('les deux boutons pointent vers la valeur, pour qu’un lecteur d’écran l’entende', async () => {
    const { fixture, el, minus, plus } = setup();
    await fixture.whenStable();
    const output = el.querySelector('output')!;

    expect(output.id).not.toBe('');
    expect(minus.getAttribute('aria-describedby')).toBe(output.id);
    expect(plus.getAttribute('aria-describedby')).toBe(output.id);
  });

  it('deux réglages sur la page ont chacun leur identifiant de valeur', async () => {
    const a = setup();
    const b = setup();
    await a.fixture.whenStable();
    await b.fixture.whenStable();
    expect(a.el.querySelector('output')!.id).not.toBe(b.el.querySelector('output')!.id);
  });

  it('un pas décimal ne cumule pas d’erreur de virgule flottante', async () => {
    const { fixture, host, plus, value } = setup();
    host.step.set(0.1);
    host.target.set(0.7);
    host.min.set(undefined);
    host.max.set(undefined);
    await fixture.whenStable();

    plus.click();
    plus.click();
    await fixture.whenStable();

    expect(host.target()).toBe(0.9);
    expect(value()).toBe('0.9 ℃');
  });

  it('affiche les décimales du pas, avec la virgule en français', async () => {
    document.documentElement.lang = 'fr';
    try {
      const { fixture, host, value } = setup();
      host.step.set(0.5);
      host.target.set(21);
      await fixture.whenStable();
      expect(value()).toBe('21,0 ℃');

      host.target.set(21.5);
      await fixture.whenStable();
      expect(value()).toBe('21,5 ℃');
    } finally {
      document.documentElement.removeAttribute('lang');
    }
  });

  it('minFractionDigits à 0 : « 21 » et « 21,5 », la valeur annoncée suit', async () => {
    document.documentElement.lang = 'fr';
    try {
      const { fixture, host, value } = setup();
      host.step.set(0.5);
      host.minFractionDigits.set(0);
      host.target.set(21);
      await fixture.whenStable();
      expect(value()).toBe('21\u00A0℃');
      expect(fixture.nativeElement.querySelector('output').textContent.trim()).toBe('21\u00A0℃');

      host.target.set(21.5);
      await fixture.whenStable();
      expect(value()).toBe('21,5\u00A0℃');

      host.minFractionDigits.set(undefined);
      host.target.set(21);
      await fixture.whenStable();
      expect(value()).toBe('21,0\u00A0℃');
    } finally {
      document.documentElement.removeAttribute('lang');
    }
  });

  it('sans borne, descend sous zéro', async () => {
    const { fixture, host, minus } = setup();
    host.min.set(undefined);
    host.target.set(0);
    await fixture.whenStable();

    minus.click();
    await fixture.whenStable();

    expect(host.target()).toBe(-1);
  });

  it('les flèches haut et bas changent la valeur quand le focus est dans le groupe', async () => {
    const { fixture, host, plus } = setup();
    await fixture.whenStable();

    const up = new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true });
    plus.dispatchEvent(up);
    plus.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    plus.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await fixture.whenStable();

    expect(up.defaultPrevented).toBe(true);
    expect(host.target()).toBe(20);
  });

  it('désactivé : rien ne change, les deux boutons le disent', async () => {
    const { fixture, host, minus, plus, el } = setup();
    host.disabled.set(true);
    await fixture.whenStable();

    plus.click();
    minus.click();
    el.querySelector('fd-stepper')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    await fixture.whenStable();

    expect(host.target()).toBe(21);
    expect(minus.getAttribute('aria-disabled')).toBe('true');
    expect(plus.getAttribute('aria-disabled')).toBe('true');
    expect(el.querySelector('fd-stepper')!.getAttribute('aria-disabled')).toBe('true');
  });

  it('`touch` ne part que quand le focus quitte le groupe', async () => {
    const { fixture, host, minus, plus } = setup();
    await fixture.whenStable();

    minus.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: plus }));
    expect(host.touched).toBe(0);

    plus.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    expect(host.touched).toBe(1);
  });

  it('fonctionne avec Signal Forms, bornes comprises', async () => {
    const fixture = TestBed.createComponent(WithSignalForms);
    await fixture.whenStable();
    const [, plus] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    );

    plus.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().target).toBe(21);

    fixture.componentInstance.model.set({ target: 30 });
    await fixture.whenStable();
    expect(plus.getAttribute('aria-disabled')).toBe('true');
  });
});
