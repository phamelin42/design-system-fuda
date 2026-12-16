import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdSection, FdSectionLevel, FdSectionTone } from './section';
import { FdLink } from '../button/link';

@Component({
  imports: [FdSection, FdLink],
  template: `
    <section
      fdSection
      [heading]="heading()"
      [tone]="tone()"
      [icon]="icon()"
      [level]="level()"
      [count]="count()"
      countLabel="5 todos"
    >
      <a fdLink slot="action" href="/todos">Tous</a>
      <p>Contenu</p>
    </section>
    <section fdSection heading="Corvées"></section>
  `,
})
class Host {
  heading = signal('Todos');
  tone = signal<FdSectionTone>('sakura');
  icon = signal<'checklist' | undefined>('checklist');
  level = signal<FdSectionLevel>(2);
  count = signal<number | undefined>(5);
}

describe('FdSection', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, root, section: root.querySelector<HTMLElement>('section')! };
  }

  it('est une région nommée par son titre', async () => {
    const { section } = await setup();
    const heading = section.querySelector('h2')!;
    expect(heading.textContent).toBe('Todos');
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.id).not.toBe('');
  });

  it('donne à chaque section un titre à l’identifiant unique', async () => {
    const { root } = await setup();
    const ids = [...root.querySelectorAll('section')].map((s) => s.getAttribute('aria-labelledby'));
    expect(new Set(ids).size).toBe(2);
  });

  it('règle le niveau du titre de 2 à 6', async () => {
    const { fixture, section } = await setup();
    for (const level of [2, 3, 4, 5, 6] as const) {
      fixture.componentInstance.level.set(level);
      await fixture.whenStable();
      expect(section.querySelectorAll(`h${level}`).length).toBe(1);
      expect(section.querySelectorAll('h2, h3, h4, h5, h6').length).toBe(1);
    }
  });

  it('pose la teinte en classe, pour chaque ton', async () => {
    const { fixture, section } = await setup();
    for (const tone of ['sakura', 'yamabuki', 'tokiwa', 'asagi', 'enji', 'fuji'] as const) {
      fixture.componentInstance.tone.set(tone);
      await fixture.whenStable();
      expect(section.classList.contains(`fd-section--${tone}`)).toBe(true);
      expect(section.classList.contains('fd-section')).toBe(true);
    }
  });

  it('lit « 5 todos » à la place du chiffre, et masque le chiffre', async () => {
    const { section } = await setup();
    const count = section.querySelector('.fd-section__count')!;
    expect(count.querySelector('[aria-hidden="true"]')!.textContent).toBe('5');
    expect(count.querySelector('.fd-sr')!.textContent).toBe('5 todos');
  });

  it('n’affiche ni compteur ni icône quand ils manquent', async () => {
    const { fixture, section } = await setup();
    fixture.componentInstance.count.set(undefined);
    fixture.componentInstance.icon.set(undefined);
    await fixture.whenStable();
    expect(section.querySelector('.fd-section__count')).toBeNull();
    expect(section.querySelector('.fd-section__icon')).toBeNull();
  });

  it('garde un compteur à zéro', async () => {
    const { fixture, section } = await setup();
    fixture.componentInstance.count.set(0);
    await fixture.whenStable();
    expect(section.querySelector('.fd-section__count')!.textContent).toContain('0');
  });

  it('projette l’action dans l’en-tête et le contenu dans le corps', async () => {
    const { section } = await setup();
    expect(section.querySelector('.fd-section__head > a[slot="action"]')!.textContent).toBe('Tous');
    expect(section.querySelector('.fd-section__body p')!.textContent).toBe('Contenu');
  });

  it('cache l’icône aux lecteurs d’écran', async () => {
    const { section } = await setup();
    expect(section.querySelector('.fd-section__icon')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('ne laisse aucun attribut `title` sur la carte (pas d’infobulle native)', async () => {
    const { root } = await setup();
    for (const section of root.querySelectorAll('section')) {
      expect(section.hasAttribute('title')).toBe(false);
    }
  });
});
