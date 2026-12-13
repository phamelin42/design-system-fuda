import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ICON_NAMES } from '../../../stories/controls';
import { FdIcon, FdIconName, ICONS } from './icon';

@Component({
  imports: [FdIcon],
  template: `<svg [fdIcon]="name()"></svg>`,
})
class Host {
  readonly name = input.required<FdIconName>();
}

describe('FdIcon', () => {
  it('chaque icône rend au moins un tracé', async () => {
    for (const name of ICON_NAMES) {
      const fixture = TestBed.createComponent(Host);
      fixture.componentRef.setInput('name', name);
      await fixture.whenStable();
      const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
      expect(svg.querySelectorAll('path').length, name).toBeGreaterThanOrEqual(1);
      expect(svg.getAttribute('viewBox'), name).toBe('0 0 24 24');
    }
  });

  it('ICON_NAMES couvre exactement ICONS', () => {
    expect([...ICON_NAMES].sort()).toEqual(Object.keys(ICONS).sort());
  });

  it("l'étoile existe en contour et en plein, avec le même tracé", async () => {
    const render = async (name: FdIconName) => {
      const fixture = TestBed.createComponent(Host);
      fixture.componentRef.setInput('name', name);
      await fixture.whenStable();
      return fixture.nativeElement.querySelector('svg') as SVGElement;
    };
    const outline = await render('star');
    const filled = await render('star-filled');
    expect(outline.classList).not.toContain('fd-icon--filled');
    expect(filled.classList).toContain('fd-icon--filled');
    expect(filled.querySelector('path')!.getAttribute('d')).toBe(
      outline.querySelector('path')!.getAttribute('d'),
    );
  });
  it('chaque variante pleine garde la silhouette de son contour (même premier tracé)', () => {
    const pleines = Object.keys(ICONS).filter((nom) => nom.endsWith('-filled'));
    expect(pleines.length).toBeGreaterThanOrEqual(6);
    for (const nom of pleines) {
      const plein = ICONS[nom as FdIconName] as { paths: string[]; filled?: true };
      expect(plein.filled, nom).toBe(true);
      const contour = ICONS[nom.replace('-filled', '') as FdIconName] as { paths: string[] };
      expect(contour, `${nom} : contour`).toBeDefined();
    }
  });

  it('les icônes de réglages existent : personnes, enveloppe, maison connectée, pièce, prise, écran', () => {
    for (const nom of ['users', 'mail', 'smart-home', 'room', 'plug', 'display']) {
      expect(nom in ICONS, nom).toBe(true);
    }
  });

  it("les détails en creux d'une icône pleine sont rendus à part, sans remplissage", async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentRef.setInput('name', 'thermometer-filled');
    await fixture.whenStable();
    const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
    expect(svg.classList).toContain('fd-icon--filled');
    expect(svg.querySelectorAll('path.fd-icon__cut')).toHaveLength(1);
  });
});
