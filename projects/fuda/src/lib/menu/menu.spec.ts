import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdMenu } from './menu';
import { FdMenuItem } from './menu-item';

// jsdom ignore l'API popover (ni `showPopover`, ni `:popover-open`, ni `ToggleEvent`) : une doublure minimale
// en reproduit le contrat pour la logique de Fuda. Ce que seul un navigateur sait (couche supérieure, Échap,
// clic dehors, retour du focus natif) est couvert par `e2e/menu.spec.ts`.
const popoverOpen = new WeakSet<Element>();
let realMatches: typeof Element.prototype.matches;

function toggle(panel: HTMLElement, newState: 'open' | 'closed') {
  panel.dispatchEvent(Object.assign(new Event('toggle'), { newState }));
}

beforeEach(() => {
  realMatches = Element.prototype.matches;
  Element.prototype.matches = function (this: Element, selector: string) {
    return selector === ':popover-open' ? popoverOpen.has(this) : realMatches.call(this, selector);
  } as typeof Element.prototype.matches;
  HTMLElement.prototype.showPopover = function () {
    popoverOpen.add(this);
    // jsdom applique `display: none` à un `[popover]` et refuse alors le focus à ses enfants.
    this.style.display = 'flex';
    toggle(this, 'open');
  };
  HTMLElement.prototype.hidePopover = function () {
    if (!popoverOpen.delete(this)) return;
    this.style.display = '';
    // Comme le navigateur : l'élément caché perd le focus, l'événement arrive ensuite.
    if (this.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    toggle(this, 'closed');
  };
});

afterEach(() => {
  Element.prototype.matches = realMatches;
  delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  delete (HTMLElement.prototype as Partial<HTMLElement>).hidePopover;
});

@Component({
  imports: [FdMenu, FdMenuItem],
  template: `
    <button id="before" type="button">Avant</button>
    @if (shown()) {
      <fd-menu label="Plus d’actions">
        <button fdMenuItem (click)="chosen.push('export')">Exporter</button>
        <button fdMenuItem (click)="chosen.push('rename')">Renommer</button>
        <button fdMenuItem destructive (click)="chosen.push('delete')">Supprimer</button>
      </fd-menu>
    }
    <button id="after" type="button">Après</button>
  `,
})
class Host {
  shown = signal(true);
  chosen: string[] = [];
}

@Component({
  imports: [FdMenu, FdMenuItem],
  template: `
    <fd-menu label="Menu A"><button fdMenuItem>A1</button></fd-menu>
    <fd-menu label="Menu B"><button fdMenuItem>B1</button></fd-menu>
    <fd-menu label="Menu vide" />
  `,
})
class Several {}

@Component({
  imports: [FdMenu, FdMenuItem],
  template: `
    <fd-menu label="Avec inactifs">
      <button fdMenuItem>A</button>
      <button fdMenuItem disabled>B</button>
      <button fdMenuItem aria-disabled="true">C</button>
      <button fdMenuItem>D</button>
    </fd-menu>
    <fd-menu label="Inactif en tête">
      <button fdMenuItem disabled>X</button>
      <button fdMenuItem>Y</button>
      <button fdMenuItem aria-disabled="true">Z</button>
    </fd-menu>
  `,
})
class WithDisabled {}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    el,
    trigger: () => el.querySelector<HTMLButtonElement>('.fd-menu button[aria-haspopup]')!,
    panel: () => el.querySelector<HTMLElement>('[role=menu]')!,
    items: () => Array.from(el.querySelectorAll<HTMLButtonElement>('[role=menuitem]')),
  };
}

const key = (target: HTMLElement, name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};

describe('FdMenu', () => {
  afterEach(() => document.body.replaceChildren());

  it('déclare un menu : déclencheur nommé, rôle menu, éléments de menu hors de la tabulation', async () => {
    const { trigger, panel, items } = await setup();

    expect(trigger().getAttribute('aria-label')).toBe('Plus d’actions');
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-controls')).toBe(panel().id);
    expect(panel().getAttribute('popover')).toBe('auto');
    expect(panel().getAttribute('aria-label')).toBe('Plus d’actions');
    expect(items().map((item) => item.tabIndex)).toEqual([-1, -1, -1]);
  });

  it('un clic ouvre le menu et met le focus sur le premier élément', async () => {
    const { fixture, trigger, items } = await setup();

    trigger().click();
    await fixture.whenStable();

    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(items()[0]);
  });

  it('flèche bas / haut depuis le déclencheur ouvre sur le premier / le dernier élément', async () => {
    const { fixture, trigger, items, panel } = await setup();

    expect(key(trigger(), 'ArrowDown').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(items()[0]);

    panel().hidePopover();
    key(trigger(), 'ArrowUp');
    await fixture.whenStable();
    expect(document.activeElement).toBe(items()[2]);
  });

  it('les flèches parcourent les éléments en boucle, Début et Fin vont aux extrémités', async () => {
    const { trigger, items, panel } = await setup();
    trigger().click();

    key(panel(), 'ArrowDown');
    expect(document.activeElement).toBe(items()[1]);
    key(panel(), 'ArrowDown');
    key(panel(), 'ArrowDown');
    expect(document.activeElement).toBe(items()[0]);
    key(panel(), 'ArrowUp');
    expect(document.activeElement).toBe(items()[2]);
    key(panel(), 'Home');
    expect(document.activeElement).toBe(items()[0]);
    key(panel(), 'End');
    expect(document.activeElement).toBe(items()[2]);
  });

  it('une touche sans rôle dans le menu n’est pas avalée', async () => {
    const { trigger, panel } = await setup();
    trigger().click();

    expect(key(panel(), 'a').defaultPrevented).toBe(false);
    expect(key(panel(), 'Enter').defaultPrevented).toBe(false);
  });

  it('choisir un élément exécute l’action, ferme le menu et rend le focus au déclencheur', async () => {
    const { fixture, host, trigger, items } = await setup();
    trigger().click();
    await fixture.whenStable();

    items()[1].click();
    await fixture.whenStable();

    expect(host.chosen).toEqual(['rename']);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
  });

  it('Tab ferme le menu et laisse le focus au déclencheur, d’où Tab continue', async () => {
    const { fixture, trigger, items, panel } = await setup();
    trigger().click();
    items()[2].focus();

    const tab = key(panel(), 'Tab');
    await fixture.whenStable();

    // Pas de preventDefault : le navigateur poursuit vers l'élément qui suit le déclencheur.
    expect(tab.defaultPrevented).toBe(false);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
  });

  it('une fermeture par le navigateur (Échap, clic dehors) rend le focus au déclencheur', async () => {
    const { fixture, trigger, panel } = await setup();
    trigger().click();

    panel().hidePopover();
    await fixture.whenStable();

    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
  });

  it('ne reprend pas le focus s’il est déjà parti ailleurs (clic sur un autre champ)', async () => {
    const { fixture, el, trigger, panel } = await setup();
    trigger().click();
    const after = el.querySelector<HTMLElement>('#after')!;

    after.focus();
    panel().hidePopover();
    await fixture.whenStable();

    expect(document.activeElement).toBe(after);
  });

  it('l’appui qui précède le clic sur un menu ouvert le ferme, il ne le rouvre pas', async () => {
    const { fixture, trigger, panel } = await setup();
    trigger().click();
    await fixture.whenStable();

    trigger().dispatchEvent(new Event('pointerdown'));
    panel().hidePopover(); // Fermeture par clic dehors, avant le clic.
    trigger().click();
    await fixture.whenStable();

    expect(trigger().getAttribute('aria-expanded')).toBe('false');

    // Le clic suivant, lui, rouvre.
    trigger().dispatchEvent(new Event('pointerdown'));
    trigger().click();
    await fixture.whenStable();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('menu ouvert puis retiré du DOM : aucune erreur, plus rien d’écouté', async () => {
    const { fixture, host, el, trigger } = await setup();
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    trigger().click();
    await fixture.whenStable();

    host.shown.set(false);
    await fixture.whenStable();

    expect(el.querySelector('fd-menu')).toBeNull();
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function), { capture: true });
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    // Défiler après coup ne casse rien.
    expect(() => window.dispatchEvent(new Event('resize'))).not.toThrow();
    removeSpy.mockRestore();
  });

  it('un redimensionnement en hauteur seule (barre d’URL, clavier virtuel) ne ferme pas le menu', async () => {
    const { fixture, trigger } = await setup();
    trigger().click();

    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();

    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('le défilement de la page ou un changement de largeur ferment le menu', async () => {
    const { fixture, trigger } = await setup();
    const width = window.innerWidth;
    trigger().click();
    window.innerWidth = width - 200;
    window.dispatchEvent(new Event('resize'));
    window.innerWidth = width;
    await fixture.whenStable();
    expect(trigger().getAttribute('aria-expanded')).toBe('false');

    trigger().click();
    document.body.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('le défilement du menu lui-même (long menu) ne le ferme pas', async () => {
    const { fixture, trigger, panel } = await setup();
    trigger().click();

    panel().dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('l’élément destructif a une icône, une classe et un filet : pas la couleur seule', async () => {
    const { items } = await setup();
    const destructive = items()[2];

    expect(destructive.classList).toContain('fd-menu-item--destructive');
    expect(destructive.querySelector('svg')).not.toBeNull();
    expect(items()[0].querySelector('svg')).toBeNull();
  });

  it('deux menus sur la page ont chacun leur panneau et leur identifiant', async () => {
    const fixture = TestBed.createComponent(Several);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const [a, b] = Array.from(el.querySelectorAll<HTMLButtonElement>('button[aria-haspopup]'));
    const panels = Array.from(el.querySelectorAll<HTMLElement>('[role=menu]'));

    expect(new Set(panels.map((panel) => panel.id)).size).toBe(3);
    expect(a.getAttribute('aria-controls')).toBe(panels[0].id);
    expect(b.getAttribute('aria-controls')).toBe(panels[1].id);

    a.click();
    // Le navigateur ferme A quand B s'ouvre (popover auto) : le focus est dans B, A ne le lui reprend pas.
    b.click();
    toggle(panels[0], 'closed');
    popoverOpen.delete(panels[0]);
    await fixture.whenStable();

    expect(a.getAttribute('aria-expanded')).toBe('false');
    expect(b.getAttribute('aria-expanded')).toBe('true');
    expect(el.contains(document.activeElement)).toBe(true);
    expect(panels[1].contains(document.activeElement)).toBe(true);
  });

  it('un menu sans élément met le focus sur le panneau, et les flèches ne plantent pas', async () => {
    const fixture = TestBed.createComponent(Several);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const empty = el.querySelectorAll<HTMLButtonElement>('button[aria-haspopup]')[2];
    const panel = el.querySelectorAll<HTMLElement>('[role=menu]')[2];

    empty.click();
    expect(document.activeElement).toBe(panel);
    expect(() => key(panel, 'ArrowDown')).not.toThrow();
    expect(() => key(panel, 'End')).not.toThrow();
  });

  describe('éléments inactifs', () => {
    async function open() {
      const fixture = TestBed.createComponent(WithDisabled);
      document.body.append(fixture.nativeElement);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const menus = Array.from(el.querySelectorAll<HTMLElement>('fd-menu'));
      const names = (menu: HTMLElement) =>
        Array.from(menu.querySelectorAll<HTMLElement>('[role=menuitem]'));
      const trigger = (menu: HTMLElement) =>
        menu.querySelector<HTMLButtonElement>('button[aria-haspopup]')!;
      return { menus, names, trigger };
    }
    const label = () => document.activeElement?.textContent?.trim();

    it('les flèches sautent les éléments `disabled` et `aria-disabled`, en boucle', async () => {
      const { menus, trigger } = await open();
      trigger(menus[0]).click();
      const panel = menus[0].querySelector<HTMLElement>('[role=menu]')!;
      expect(label()).toBe('A');

      key(panel, 'ArrowDown');
      expect(label()).toBe('D');
      key(panel, 'ArrowDown');
      expect(label()).toBe('A');
      key(panel, 'ArrowUp');
      expect(label()).toBe('D');
      key(panel, 'ArrowUp');
      expect(label()).toBe('A');
    });

    it('Début et Fin, et l’ouverture, visent le premier et le dernier élément actifs', async () => {
      const { menus, trigger } = await open();
      trigger(menus[1]).click();
      const panel = menus[1].querySelector<HTMLElement>('[role=menu]')!;
      expect(label()).toBe('Y');
      key(panel, 'End');
      expect(label()).toBe('Y');
      key(panel, 'Home');
      expect(label()).toBe('Y');
      key(panel, 'ArrowDown');
      expect(label()).toBe('Y');
    });
  });
});
