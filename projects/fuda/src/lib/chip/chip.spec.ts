import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdChip } from './chip';

@Component({
  imports: [FdChip],
  template: `
    <fd-chip label="Les miennes" soft [(selected)]="mine" />
    <fd-chip label="Favorites" icon="star" selectedIcon="star-filled" [(selected)]="favorites" />
    <fd-chip label="Pinned" icon="star" soft [(selected)]="pinned" />
  `,
})
class Host {
  mine = signal(false);
  favorites = signal(false);
  pinned = signal(false);
}

const buttons = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLButtonElement>('button'));
const iconPath = (button: HTMLElement) =>
  button.querySelector('svg')!.classList.contains('fd-icon--filled');

describe('FdChip (filtre à bascule)', () => {
  it('est un bouton `aria-pressed` qui bascule au clic', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [mine] = buttons(fixture.nativeElement);

    expect(mine.getAttribute('aria-pressed')).toBe('false');
    mine.click();
    await fixture.whenStable();

    expect(mine.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.componentInstance.mine()).toBe(true);
    mine.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.mine()).toBe(false);
  });

  it('la variante douce porte sa classe', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [mine, favorites] = buttons(fixture.nativeElement);

    expect(mine.classList).toContain('fd-chip--soft');
    expect(favorites.classList).not.toContain('fd-chip--soft');
  });

  it('une icône remplace la coche, et change à l’état actif', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [mine, favorites] = buttons(fixture.nativeElement);

    expect(mine.querySelector('.fd-chip__check')).not.toBeNull();
    expect(favorites.querySelector('.fd-chip__check')).toBeNull();
    expect(iconPath(favorites)).toBe(false);

    favorites.click();
    await fixture.whenStable();
    expect(iconPath(favorites)).toBe(true);
  });

  it('une icône sans icône d’état actif garde la coche : l’état ne passe pas par la couleur seule', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const pinned = buttons(fixture.nativeElement)[2];

    expect(pinned.querySelector('.fd-chip__icon')).not.toBeNull();
    expect(pinned.querySelector('.fd-chip__check')).not.toBeNull();

    pinned.click();
    await fixture.whenStable();

    expect(pinned.getAttribute('aria-pressed')).toBe('true');
    expect(pinned.querySelector('.fd-chip__icon')).not.toBeNull();
    expect(pinned.querySelector('.fd-chip__check')).not.toBeNull();
  });
});
