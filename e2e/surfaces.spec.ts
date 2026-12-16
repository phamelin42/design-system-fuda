import { expect, test, type Locator, type Page } from '@playwright/test';
import { openStory } from './stories';

// Targets of 48 px (WCAG 2.5.8 and the Fuda rule) for the controls reworked in 0.6.0, measured on the rendered
// boxes: jsdom has no layout.
const MIN = 48;

async function expectTarget(locator: Locator, name: string) {
  const count = await locator.count();
  expect(count, `${name}: nothing to measure`).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = (await locator.nth(i).boundingBox())!;
    expect(box.height, `${name} #${i} height`).toBeGreaterThanOrEqual(MIN);
    expect(box.width, `${name} #${i} width`).toBeGreaterThanOrEqual(MIN);
  }
}

async function expectHeight(locator: Locator, name: string) {
  const count = await locator.count();
  expect(count, `${name}: nothing to measure`).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    expect((await locator.nth(i).boundingBox())!.height, `${name} #${i}`).toBeGreaterThanOrEqual(
      MIN,
    );
  }
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`targets of 48 px (${theme})`, () => {
    test('checkbox: row of 48 px and native input of 48 x 48', async ({ page }) => {
      await openStory(page, 'forms-checkbox--default', theme);
      await expectHeight(page.locator('.fd-check'), 'fd-checkbox');
      await expectTarget(page.locator('.fd-check__input'), 'checkbox input');
    });

    test('radio group: row of 48 px and native input of 48 x 48', async ({ page }) => {
      await openStory(page, 'forms-radio-group--default', theme);
      await expectHeight(page.locator('.fd-radio'), 'fd-radio');
      await expectTarget(page.locator('.fd-radio__input'), 'radio input');
    });

    test('select and slider: 48 px high', async ({ page }) => {
      await openStory(page, 'forms-select--default', theme);
      await expectHeight(page.locator('select.fd-input'), 'fd-select');
      await openStory(page, 'forms-slider--default', theme);
      await expectHeight(page.locator('input.fd-slider'), 'fd-slider');
    });

    test('link badge: 48 px target around the 32 px pill', async ({ page }) => {
      await openStory(page, 'status-badge--default', theme);
      const link = page.locator('a.fd-badge--link').first();
      const box = (await link.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(32);
      // The pill is 32 px; the 8 px above and below belong to the link (`::after`).
      for (const y of [box.y - 7, box.y + box.height + 7]) {
        const hit = await page.evaluate(
          ([x, py]) => document.elementFromPoint(x, py)?.closest('a.fd-badge--link') !== null,
          [box.x + box.width / 2, y],
        );
        expect(hit, `point at y=${y}`).toBe(true);
      }
    });

    test('section: action in the header and rows are 48 px', async ({ page }) => {
      await openStory(page, 'content-section--default', theme);
      await expectTarget(page.locator('.fd-section__head > [slot="action"]'), 'section action');
      await expectHeight(page.locator('.fd-row'), '.fd-row');
    });
  });
}

// The section clips its content (`overflow: hidden`, rounded corners): the focus ring of the header action must
// stay inside it, or it is cut off at the top and bottom.
async function ringExtent(page: Page, action: Locator) {
  return action.evaluate((el) => {
    const shadow = getComputedStyle(el).boxShadow;
    return shadow.includes('inset') ? 0 : 4;
  });
}

test('section: the focus ring of the header action is not clipped', async ({ page }) => {
  await openStory(page, 'content-section--default');
  const action = page.locator('.fd-section__head > [slot="action"]').first();
  await page.keyboard.press('Tab');
  await expect(action).toBeFocused();
  const extent = await ringExtent(page, action);
  const box = (await action.boundingBox())!;
  const section = (await page.locator('.fd-section').first().boundingBox())!;
  const border = 2;
  expect(box.y - extent).toBeGreaterThanOrEqual(section.y + border);
  expect(box.y + box.height + extent).toBeLessThanOrEqual(section.y + section.height - border);
  expect(box.x + box.width + extent).toBeLessThanOrEqual(section.x + section.width - border);
  await expect(page.locator('.fd-section').first()).toHaveScreenshot('section-action-focus.png', {
    clip: { x: section.x, y: section.y, width: section.width, height: 84 },
  });
});
