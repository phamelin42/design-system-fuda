import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdSky } from './sky';

@Component({
  imports: [FdSky],
  template: `<fd-sky><p>Mercredi</p></fd-sky>`,
})
class Host {}

describe('FdSky', () => {
  it('projette le contenu et cache la fleur de décor', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const sky = (fixture.nativeElement as HTMLElement).querySelector('fd-sky')!;
    expect(sky.classList.contains('fd-sky')).toBe(true);
    expect(sky.querySelector('.fd-sky__content p')!.textContent).toBe('Mercredi');
    expect(sky.querySelector('svg.fd-sky__flower')!.getAttribute('aria-hidden')).toBe('true');
  });
});
