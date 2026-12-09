import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdAppBar } from './app-bar';

@Component({
  imports: [FdAppBar],
  template: `
    <fd-app-bar>
      <button slot="start" type="button">Retour</button>
      <h1>Recettes de la semaine</h1>
      <button slot="actions" type="button">Filtrer</button>
      <button slot="actions" type="button">Trier</button>
    </fd-app-bar>
  `,
})
class Host {}

describe('FdAppBar', () => {
  it("projette début, titre et actions dans l'ordre", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('fd-app-bar') as HTMLElement;

    expect([...bar.children].map((c) => c.className)).toEqual([
      'fd-app-bar__start',
      'fd-app-bar__title',
      'fd-app-bar__actions',
    ]);
    const [start, title, actions] = [...bar.children];
    expect(start.textContent?.trim()).toBe('Retour');
    expect(title.querySelector('h1')?.textContent).toBe('Recettes de la semaine');
    expect([...actions.querySelectorAll('button')].map((b) => b.textContent)).toEqual([
      'Filtrer',
      'Trier',
    ]);
  });
});
