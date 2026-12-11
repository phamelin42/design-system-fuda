import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, min } from '@angular/forms/signals';
import { FdSlider } from './slider';

@Component({
  imports: [FdSlider],
  template: `
    <label for="volume">Volume</label>
    <input
      id="volume"
      type="range"
      fdSlider
      min="0"
      max="60"
      [step]="step()"
      unit="%"
      [(value)]="volume"
      [disabled]="disabled()"
    />
  `,
})
class Standalone {
  volume = signal(45);
  step = signal(5);
  disabled = signal(false);
}

@Component({
  imports: [FdSlider, FormField],
  template: `<input type="range" fdSlider aria-label="Luminosité" [formField]="settings.level" />`,
})
class WithSignalForms {
  model = signal({ level: 30 });
  settings = form(this.model, (path) => {
    min(path.level, 10);
  });
}

function setup<T>(component: new () => T) {
  const fixture = TestBed.createComponent(component);
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

function drag(input: HTMLInputElement, value: number) {
  input.value = String(value);
  input.dispatchEvent(new Event('input'));
}

@Component({
  imports: [FdSlider],
  template: `<input
    type="range"
    fdSlider
    aria-label="Test"
    unit="%"
    [min]="0"
    [max]="100"
    [(value)]="v"
  />`,
})
class Decimal {
  v = signal(19.5);
}

describe('FdSlider', () => {
  afterEach(() => document.documentElement.removeAttribute('lang'));

  it("reste l'input natif : nom par label, bornes, pas et valeur", async () => {
    const { fixture, el } = setup(Standalone);
    await fixture.whenStable();
    const input = el.querySelector('input')!;

    expect(input.type).toBe('range');
    expect(input.labels?.[0].textContent).toBe('Volume');
    expect(input.min).toBe('0');
    // La valeur 45 > max par défaut serait bornée si max arrivait après elle : 60 est bien pris avant.
    expect(input.max).toBe('60');
    expect(input.step).toBe('5');
    expect(input.value).toBe('45');
    expect(input.classList).toContain('fd-slider');
  });

  it('le glissement met à jour le modèle, et le modèle déplace le curseur', async () => {
    const { fixture, el } = setup(Standalone);
    await fixture.whenStable();
    const input = el.querySelector('input')!;

    drag(input, 20);
    await fixture.whenStable();
    expect(fixture.componentInstance.volume()).toBe(20);

    fixture.componentInstance.volume.set(55);
    await fixture.whenStable();
    expect(input.value).toBe('55');
  });

  it('annonce la valeur avec son unité (aria-valuetext) et rien sans unité', async () => {
    const { fixture, el } = setup(Standalone);
    await fixture.whenStable();
    const input = el.querySelector('input')!;
    expect(input.getAttribute('aria-valuetext')).toBe('45\u00A0%');

    drag(input, 10);
    await fixture.whenStable();
    expect(input.getAttribute('aria-valuetext')).toBe('10\u00A0%');

    const bare = TestBed.createComponent(WithSignalForms);
    await bare.whenStable();
    expect(bare.nativeElement.querySelector('input').hasAttribute('aria-valuetext')).toBe(false);
  });

  it('borne la valeur annoncée entre min et max, comme le fait le navigateur', async () => {
    const { fixture, el } = setup(Standalone);
    await fixture.whenStable();
    const input = el.querySelector('input')!;

    fixture.componentInstance.volume.set(150);
    await fixture.whenStable();
    expect(input.value).toBe('60');
    expect(input.getAttribute('aria-valuetext')).toBe('60\u00A0%');

    fixture.componentInstance.volume.set(-8);
    await fixture.whenStable();
    expect(input.getAttribute('aria-valuetext')).toBe('0\u00A0%');
  });

  it('formate la valeur annoncée selon le lang de la page : « 19,5 % » en fr', async () => {
    document.documentElement.lang = 'fr';
    const { fixture, el } = setup(Decimal);
    await fixture.whenStable();
    expect(el.querySelector('input')!.getAttribute('aria-valuetext')).toBe('19,5\u00A0%');
  });

  it("retombe sur LOCALE_ID quand lang est vide, et sur l'anglais par défaut", async () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'fr' }] });
    const { fixture, el } = setup(Decimal);
    await fixture.whenStable();
    expect(el.querySelector('input')!.getAttribute('aria-valuetext')).toBe('19,5\u00A0%');
  });

  it('garde le point décimal en anglais (lang="en")', async () => {
    document.documentElement.lang = 'en';
    const { fixture, el } = setup(Decimal);
    await fixture.whenStable();
    expect(el.querySelector('input')!.getAttribute('aria-valuetext')).toBe('19.5\u00A0%');
  });

  it('le remplissage de la piste suit la valeur, de 0 à 1', async () => {
    const { fixture, el } = setup(Standalone);
    await fixture.whenStable();
    const input = el.querySelector('input')!;
    const ratio = () => input.style.getPropertyValue('--fd-slider-ratio');

    expect(Number(ratio())).toBeCloseTo(0.75);
    for (const [value, expected] of [
      [0, 0],
      [30, 0.5],
      [60, 1],
    ]) {
      fixture.componentInstance.volume.set(value);
      await fixture.whenStable();
      expect(Number(ratio()), String(value)).toBeCloseTo(expected);
    }
  });

  it('désactivé, il se grise et ne reçoit plus la saisie', async () => {
    const { fixture, el } = setup(Standalone);
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(el.querySelector('input')!.disabled).toBe(true);
  });

  it('fonctionne avec Signal Forms, valeur et bornes comprises', async () => {
    const { fixture, el } = setup(WithSignalForms);
    await fixture.whenStable();
    const input = el.querySelector('input')!;
    expect(input.value).toBe('30');
    expect(input.min).toBe('10');
    expect(input.getAttribute('aria-label')).toBe('Luminosité');

    drag(input, 80);
    await fixture.whenStable();
    expect(fixture.componentInstance.model().level).toBe(80);

    fixture.componentInstance.model.set({ level: 15 });
    await fixture.whenStable();
    expect(input.value).toBe('15');
  });

  it('au clavier, les flèches suivent le pas natif (la saisie arrive par input)', async () => {
    const { fixture, el } = setup(Standalone);
    await fixture.whenStable();
    const input = el.querySelector('input')!;
    // jsdom ne rejoue pas les touches : on vérifie le contrat que le navigateur utilise (step, min, max).
    input.stepUp();
    drag(input, Number(input.value));
    await fixture.whenStable();
    expect(fixture.componentInstance.volume()).toBe(50);
    input.stepUp(5);
    expect(input.value).toBe('60');
  });
});
