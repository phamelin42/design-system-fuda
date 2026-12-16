import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdBadge } from './badge';

@Component({
  imports: [FdBadge],
  template: `
    <fd-badge tone="enji" soft icon="warning">En retard</fd-badge>
    <a fdBadge tone="tokiwa" soft icon="share" href="/courses">Ouvrir la liste</a>
    <fd-badge>Neutre</fd-badge>
  `,
})
class Host {}

describe('FdBadge', () => {
  it('ajoute une icône décorative devant le texte', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [status, link, plain] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.fd-badge'),
    ];
    expect(status.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(status.textContent!.trim()).toBe('En retard');
    expect(plain.querySelector('svg')).toBeNull();
    expect(status.classList.contains('fd-badge--link')).toBe(false);
    // La pastille de lien reste un vrai lien.
    expect(link.tagName).toBe('A');
    expect(link.classList.contains('fd-badge--link')).toBe(true);
    expect(link.getAttribute('href')).toBe('/courses');
  });
});
