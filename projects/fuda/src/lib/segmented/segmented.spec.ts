import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { FdSegmented, FdSegmentedOption } from './segmented';

const MODES: FdSegmentedOption[] = [
  { value: 'eco', label: 'Éco' },
  { value: 'confort', label: 'Confort' },
  { value: 'boost', label: 'Boost' },
  { value: 'hors-gel', label: 'Hors-gel' },
];

@Component({
  imports: [FdSegmented],
  template: `<fd-segmented
    legend="Mode"
    [options]="options()"
    [(value)]="mode"
    [disabled]="disabled()"
  />`,
})
class Standalone {
  options = signal(MODES);
  mode = signal('eco');
  disabled = signal(false);
}

@Component({
  imports: [FdSegmented, FormField],
  template: `<fd-segmented legend="Filtre" [options]="options" [formField]="filters.scope" />`,
})
class WithSignalForms {
  options = [
    { value: 'all', label: 'Toutes' },
    { value: 'mine', label: 'Les miennes' },
  ];
  model = signal({ scope: 'all' });
  filters = form(this.model);
}

const radios = (el: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLInputElement>('input[type=radio]'));

describe('FdSegmented', () => {
  it('est un groupe radio nommé, une touche par option, une seule cochée', async () => {
    const fixture = TestBed.createComponent(Standalone);
    await fixture.whenStable();
    const group = fixture.nativeElement.querySelector('fd-segmented') as HTMLElement;

    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-label')).toBe('Mode');
    expect(radios(group).map((radio) => radio.labels?.[0].textContent?.trim())).toEqual([
      'Éco',
      'Confort',
      'Boost',
      'Hors-gel',
    ]);
    expect(radios(group).map((radio) => radio.checked)).toEqual([true, false, false, false]);
    // Un seul groupe natif : c'est lui qui apporte les flèches et le Tab unique.
    expect(new Set(radios(group).map((radio) => radio.name)).size).toBe(1);
  });

  it('un clic sur un segment change la valeur', async () => {
    const fixture = TestBed.createComponent(Standalone);
    await fixture.whenStable();
    const group = fixture.nativeElement as HTMLElement;

    radios(group)[3].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.mode()).toBe('hors-gel');
    expect(radios(group).map((radio) => radio.checked)).toEqual([false, false, false, true]);
  });

  it('suit la valeur posée par l’application', async () => {
    const fixture = TestBed.createComponent(Standalone);
    await fixture.whenStable();

    fixture.componentInstance.mode.set('boost');
    await fixture.whenStable();

    expect(radios(fixture.nativeElement).findIndex((radio) => radio.checked)).toBe(2);
  });

  it('désactivé : aucune option ne se choisit et le groupe le dit', async () => {
    const fixture = TestBed.createComponent(Standalone);
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    const group = fixture.nativeElement.querySelector('fd-segmented') as HTMLElement;

    expect(group.getAttribute('aria-disabled')).toBe('true');
    expect(radios(group).every((radio) => radio.disabled)).toBe(true);
  });

  it('une option désactivée est sautée, les autres restent actives', async () => {
    const fixture = TestBed.createComponent(Standalone);
    fixture.componentInstance.options.set([MODES[0], { ...MODES[1], disabled: true }, MODES[2]]);
    await fixture.whenStable();

    expect(radios(fixture.nativeElement).map((radio) => radio.disabled)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('fonctionne avec Signal Forms dans les deux sens', async () => {
    const fixture = TestBed.createComponent(WithSignalForms);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(radios(el).map((radio) => radio.checked)).toEqual([true, false]);

    radios(el)[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().scope).toBe('mine');

    fixture.componentInstance.model.set({ scope: 'all' });
    await fixture.whenStable();
    expect(radios(el).map((radio) => radio.checked)).toEqual([true, false]);
  });

  it('deux groupes sur la page ne partagent pas leur nom natif', async () => {
    const first = TestBed.createComponent(Standalone);
    const second = TestBed.createComponent(Standalone);
    await first.whenStable();
    await second.whenStable();

    expect(radios(first.nativeElement)[0].name).not.toBe(radios(second.nativeElement)[0].name);
  });
});
