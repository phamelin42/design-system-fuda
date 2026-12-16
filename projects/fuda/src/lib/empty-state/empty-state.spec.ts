import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdEmptyState, FdEmptyStateArt } from './empty-state';
import { EMBLEM_NAMES } from '../emblem/emblem';

@Component({
  imports: [FdEmptyState],
  template: `
    <fd-empty-state [emblem]="art()" title="Rien à faire" text="Ajoutez le premier.">
      @if (withAction()) {
        <button slot="action">Ajouter</button>
      }
    </fd-empty-state>
  `,
})
class Host {
  art = signal<FdEmptyStateArt>('hana');
  withAction = signal(true);
}

describe('FdEmptyState', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  it('dessine la fleur seule, décorative, pour `hana`', async () => {
    const { root } = await setup();
    expect(root.querySelector('svg.fd-empty__hana')!.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('.fd-mon')).toBeNull();
  });

  it('dessine chaque emblème, jamais la fleur', async () => {
    const { fixture, root } = await setup();
    for (const name of EMBLEM_NAMES) {
      fixture.componentInstance.art.set(name);
      await fixture.whenStable();
      expect(root.querySelector('.fd-mon')).not.toBeNull();
      expect(root.querySelector('.fd-empty__hana')).toBeNull();
    }
  });

  it('range l’action facultative dans son conteneur, qui reste vide sans elle', async () => {
    const { fixture, root } = await setup();
    expect(root.querySelector('.fd-empty__action button')!.textContent).toBe('Ajouter');
    fixture.componentInstance.withAction.set(false);
    await fixture.whenStable();
    expect(root.querySelector('.fd-empty__action')!.children.length).toBe(0);
    expect(root.querySelector('.fd-empty__action')!.textContent!.trim()).toBe('');
  });
});
