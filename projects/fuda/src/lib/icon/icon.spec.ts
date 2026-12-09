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
});
