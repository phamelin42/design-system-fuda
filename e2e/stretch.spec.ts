import { expect, test, type Page } from '@playwright/test';
import { openStory } from './stories';

// The controls used to have a fixed height (and width, for the icon button), which also kept them from
// stretching in a flex row or column or in a grid cell. With only minimums they stretched (a 44 px button 120 px
// high in a row, a 44 px icon button 400 px wide in a column). Expected sizes are those of the previous version
// (cc1dc69), measured at 960 px in the three containers, except for the targets that went from 44 to 48 px in
// 0.5.0 (the medium button and icon button): only their height (and the icon button's width) changed.
test.use({ viewport: { width: 960, height: 800 } });

type Size = [number, number];
type Case = { story: string; selector: string; row: Size; col: Size; grid: Size | null };

const CASES: Case[] = [
  {
    story: 'actions-button--default',
    selector: '.fd-button--sm',
    row: [175.06, 36],
    col: [400, 36],
    grid: [200, 36],
  },
  {
    story: 'actions-button--default',
    selector: '.fd-button:not(.fd-button--sm):not(.fd-button--lg)',
    row: [183.06, 48],
    col: [400, 48],
    grid: [200, 48],
  },
  {
    story: 'actions-button--default',
    selector: '.fd-button--lg',
    row: [207.78, 52],
    col: [400, 52],
    grid: null,
  },
  {
    story: 'actions-icon-button--default',
    selector: '.fd-icon-button:not(.fd-icon-button--sm)',
    row: [48, 48],
    col: [48, 48],
    grid: [48, 48],
  },
  {
    story: 'actions-icon-button--default',
    selector: '.fd-icon-button--sm',
    row: [36, 36],
    col: [36, 36],
    grid: [36, 36],
  },
  {
    story: 'status-chip--default',
    selector: '.fd-chip:not(.fd-chip--input)',
    row: [84.75, 36],
    col: [400, 36],
    grid: [200, 36],
  },
  {
    story: 'status-chip--default',
    selector: '.fd-chip--input',
    row: [106.75, 36],
    col: [400, 36],
    grid: [200, 36],
  },
  {
    story: 'status-badge--default',
    selector: '.fd-badge',
    row: [58.66, 22],
    col: [400, 22],
    grid: [200, 22],
  },
  {
    story: 'forms-text-field--default',
    selector: 'input.fd-input',
    row: [400, 48],
    col: [400, 48],
    grid: [200, 48],
  },
  {
    story: 'forms-segmented--default',
    selector: '.fd-segmented',
    row: [400, 48],
    col: [400, 48],
    grid: [200, 78],
  },
  {
    story: 'forms-stepper--default',
    selector: '.fd-stepper',
    row: [162, 50],
    col: [400, 50],
    grid: [200, 50],
  },
  {
    story: 'forms-stepper--default',
    selector: '.fd-stepper__button',
    row: [48, 48],
    col: [48, 48],
    grid: [48, 48],
  },
  {
    story: 'overlays-menu--default',
    selector: '.fd-menu__trigger',
    row: [48, 48],
    col: [48, 48],
    grid: [48, 48],
  },
  {
    story: 'status-gauge--default',
    selector: '.fd-gauge',
    row: [400, 10],
    col: [400, 10],
    grid: [200, 10],
  },
  {
    story: 'identity-assignee--default',
    selector: '.fd-assignee',
    row: [81.11, 28],
    col: [400, 28],
    grid: [200, 28],
  },
  {
    story: 'status-chip--default',
    selector: '.fd-chip--soft',
    row: [141.33, 36],
    col: [400, 36],
    grid: [200, 36],
  },
];

const CONTAINERS = {
  row: 'display:flex;height:120px;width:400px',
  col: 'display:flex;flex-direction:column;height:300px;width:400px',
  grid: 'display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:120px;width:400px',
} as const;

async function sizeIn(page: Page, selector: string, css: string): Promise<Size> {
  return page.evaluate(
    ({ selector, css }) => {
      const host = document.createElement('div');
      host.style.cssText = `${css};position:absolute;left:0;top:0`;
      host.appendChild(document.querySelector(selector)!.cloneNode(true));
      document.body.appendChild(host);
      const box = host.firstElementChild!.getBoundingClientRect();
      host.remove();
      return [box.width, box.height] as Size;
    },
    { selector, css },
  );
}

for (const c of CASES) {
  test(`${c.story} ${c.selector}: same size as before in a flex row, a flex column and a grid`, async ({
    page,
  }) => {
    await openStory(page, c.story);
    for (const [name, css] of Object.entries(CONTAINERS)) {
      const [w, h] = await sizeIn(page, c.selector, css);
      // The large button (208 px of label) no longer overflows a 200 px cell: it wraps, on purpose.
      const expected = c[name as keyof typeof CONTAINERS];
      if (!expected) continue;
      const [ew, eh] = expected;
      expect(h, `${name}: height`).toBeCloseTo(eh, 0);
      expect(w, `${name}: width`).toBeCloseTo(ew, 0);
    }
  });
}

// The internal overrides of the close buttons (32 px) must still beat the 48 px minimum of the icon button.
test('alert: the close button stays 32 px', async ({ page }) => {
  await page.goto('/iframe.html?id=status-alert--default&viewMode=story&args=dismissible:!true');
  await page.locator('.fd-alert .fd-icon-button').first().waitFor();
  for (const button of await page.locator('.fd-alert .fd-icon-button').all()) {
    expect(await button.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight])).toEqual([
      32, 32,
    ]);
  }
});

test('toast: the close button stays 32 px and the toast 82 px high', async ({ page }) => {
  await openStory(page, 'status-toast--default');
  await page.locator('button.fd-button').first().click();
  const close = page.locator('.fd-toast .fd-icon-button').first();
  await close.waitFor();
  expect(await close.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight])).toEqual([
    32, 32,
  ]);
  expect(
    await page
      .locator('.fd-toast')
      .first()
      .evaluate((el: HTMLElement) => el.offsetHeight),
  ).toBe(82);
});
