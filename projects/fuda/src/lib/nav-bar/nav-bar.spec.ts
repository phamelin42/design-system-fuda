import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdNavBar, FdNavBarOrientation } from './nav-bar';
import { ICONS } from '../icon/icon';
import { FdNavItem } from './nav-item';

@Component({
  imports: [FdNavBar, FdNavItem],
  template: `
    <fd-nav-bar label="Sections" [orientation]="orientation()">
      <a fdNavItem icon="home" href="#a">Accueil</a>
      <a fdNavItem icon="checklist" href="#b" aria-current="page">Todos</a>
      <a fdNavItem icon="message" href="#c" [badge]="badge()" badgeLabel="3 alertes">Maison</a>
    </fd-nav-bar>
  `,
})
class Host {
  orientation = signal<FdNavBarOrientation>('bar');
  badge = signal<number | null>(0);
}

@Component({
  imports: [FdNavBar, FdNavItem],
  template: `<fd-nav-bar label="S"
    ><a fdNavItem icon="settings" href="#a" aria-current="page">Réglages</a></fd-nav-bar
  >`,
})
class HostSansPlein {}

describe('FdNavBar', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('rend un nav nommé', async () => {
    const { el } = await setup();
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Sections');
    expect(el.querySelectorAll('nav a.fd-nav-item')).toHaveLength(3);
  });

  it("la pastille n'apparaît qu'au-dessus de zéro", async () => {
    const { fixture, el } = await setup();
    for (const vide of [0, null]) {
      fixture.componentInstance.badge.set(vide);
      await fixture.whenStable();
      expect(el.querySelector('.fd-nav-item__badge'), String(vide)).toBeNull();
      expect(el.textContent).not.toContain('3 alertes');
    }

    fixture.componentInstance.badge.set(3);
    await fixture.whenStable();
    const badge = el.querySelector('.fd-nav-item__badge') as HTMLElement;
    expect(badge.textContent?.trim()).toBe('3');
    expect(badge.getAttribute('aria-hidden')).toBe('true');
    const link = badge.closest('a') as HTMLElement;
    expect(link.textContent).toContain('3 alertes');
    expect(link.querySelector('.fd-sr')?.textContent).toBe('3 alertes');
  });

  it("l'état actif se lit aussi par aria-current, pas seulement par la couleur", async () => {
    const { el } = await setup();
    const actifs = el.querySelectorAll('a[aria-current="page"]');
    expect(actifs).toHaveLength(1);
    expect(actifs[0].textContent).toContain('Todos');
  });

  it("l'orientation rail pose sa classe", async () => {
    const { fixture, el } = await setup();
    const host = el.querySelector('fd-nav-bar') as HTMLElement;
    expect(host.classList.contains('fd-nav-bar')).toBe(true);
    expect(host.classList.contains('fd-nav-bar--rail')).toBe(false);

    fixture.componentInstance.orientation.set('rail');
    await fixture.whenStable();
    expect(host.classList.contains('fd-nav-bar--rail')).toBe(true);
  });
  it("chaque icône de la barre de Jeanette a sa variante pleine, montrée par l'onglet actif", async () => {
    // Les cinq onglets de l'application : le contour et le plein existent, les deux sont dans l'onglet et
    // le CSS (`aria-current`) choisit lequel s'affiche.
    for (const nom of ['home', 'checklist', 'meal', 'thermometer', 'message'] as const) {
      expect(`${nom}-filled` in ICONS, nom).toBe(true);
    }
    const { el } = await setup();
    const actif = el.querySelector('a[aria-current="page"]') as HTMLElement;
    expect(actif.classList).toContain('fd-nav-item--has-filled');
    expect(actif.querySelector('.fd-nav-item__outline')).not.toBeNull();
    const plein = actif.querySelector('.fd-nav-item__solid') as SVGElement;
    expect(plein.classList).toContain('fd-icon--filled');
    expect(plein.getAttribute('aria-hidden')).toBe('true');
  });

  it("une icône sans variante pleine n'a que son contour", async () => {
    const fixture = TestBed.createComponent(HostSansPlein);
    await fixture.whenStable();
    const lien = fixture.nativeElement.querySelector('a') as HTMLElement;
    expect(lien.classList).not.toContain('fd-nav-item--has-filled');
    expect(lien.querySelector('.fd-nav-item__solid')).toBeNull();
    expect(lien.querySelectorAll('svg')).toHaveLength(1);
  });
});
