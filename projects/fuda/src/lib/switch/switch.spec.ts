import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdSwitch } from './switch';

@Component({
  imports: [FdSwitch],
  template: `<fd-switch [(checked)]="on" [ariaDisabled]="soft()" [disabled]="hard()"
    >Mode</fd-switch
  >`,
})
class Host {
  on = signal(false);
  soft = signal(false);
  hard = signal(false);
}

describe('FdSwitch', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    return { fixture, host: fixture.componentInstance, input };
  }

  it('un clic bascule', async () => {
    const { fixture, host, input } = await setup();
    input.click();
    await fixture.whenStable();
    expect(host.on()).toBe(true);
  });

  it('désactivé par aria-disabled : reste focalisable, grisé, clic et Espace sans effet', async () => {
    const { fixture, host, input } = await setup();
    host.soft.set(true);
    await fixture.whenStable();

    expect(input.getAttribute('aria-disabled')).toBe('true');
    expect(input.disabled).toBe(false);
    expect(input.tabIndex).toBeGreaterThanOrEqual(0);
    input.focus();
    expect(document.activeElement).toBe(input);

    const change = vi.fn();
    input.addEventListener('change', change);
    input.click();
    // Espace sur une case : le navigateur déclenche un clic au relâchement.
    input.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    await fixture.whenStable();
    expect(host.on()).toBe(false);
    expect(input.checked).toBe(false);
    expect(change).not.toHaveBeenCalled();
  });

  it('sans aria-disabled, rien ne traîne dans le DOM', async () => {
    const { input } = await setup();
    expect(input.hasAttribute('aria-disabled')).toBe(false);
  });

  it('disabled reste inchangé : case désactivée, hors tabulation', async () => {
    const { fixture, host, input } = await setup();
    host.hard.set(true);
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });
});
