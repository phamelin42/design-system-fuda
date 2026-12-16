import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdAssignee } from './assignee';

@Component({
  imports: [FdAssignee],
  template: `<fd-assignee [name]="name()" [tone]="tone()" />`,
})
class Host {
  name = signal('Camille');
  tone = signal<'fuji' | 'asagi'>('fuji');
}

describe('FdAssignee', () => {
  it('écrit le nom, avec son initiale en renfort décoratif', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.fd-assignee__name')!.textContent).toBe('Camille');
    const initial = el.querySelector('.fd-assignee__initial')!;
    expect(initial.textContent).toBe('C');
    // Lue une fois seulement : « C Camille » ne s'annonce pas.
    expect(initial.getAttribute('aria-hidden')).toBe('true');
  });

  it('met en majuscule l’initiale d’un nom accentué ou en minuscules', async () => {
    const fixture = TestBed.createComponent(Host);
    for (const [name, initial] of [
      ['émile', 'É'],
      ['  sam', 'S'],
      ['Ōta', 'Ō'],
    ]) {
      fixture.componentInstance.name.set(name);
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('.fd-assignee__initial').textContent).toBe(
        initial,
      );
    }
  });

  it('un nom vide ne casse pas', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.name.set('');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.fd-assignee__initial').textContent).toBe('');
  });

  it('`asagi` change de teinte, `fuji` est la teinte par défaut', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('fd-assignee') as HTMLElement;
    expect(host.classList).not.toContain('fd-assignee--asagi');

    fixture.componentInstance.tone.set('asagi');
    await fixture.whenStable();
    expect(host.classList).toContain('fd-assignee--asagi');
  });
});
