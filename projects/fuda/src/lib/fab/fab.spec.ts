import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdIcon } from '../icon/icon';
import { FdFab } from './fab';

@Component({
  imports: [FdFab, FdIcon],
  template: `
    <button fdFab label="Ajouter un todo"><svg fdIcon="plus"></svg></button>
    <button fdFab label="Envoyer" type="submit"><svg fdIcon="check"></svg></button>
  `,
})
class Host {}

describe('FdFab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
  }

  it('porte son nom accessible', async () => {
    const [fab] = await setup();
    expect(fab.getAttribute('aria-label')).toBe('Ajouter un todo');
    expect(fab.classList.contains('fd-fab')).toBe(true);
    expect(fab.querySelector('svg')).not.toBeNull();
  });

  it('vaut type="button" par défaut, sans écraser celui que le consommateur pose', async () => {
    const [defaut, submit] = await setup();
    expect(defaut.getAttribute('type')).toBe('button');
    expect(submit.getAttribute('type')).toBe('submit');
  });
});
