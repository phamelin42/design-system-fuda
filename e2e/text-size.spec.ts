import { expect, test, type Locator, type Page } from '@playwright/test';
import { openStory } from './stories';
import { applyTextZoom } from './text-zoom';

// WCAG 1.4.4: at 200 % text on a 390 px phone, a control grows with its text instead of clipping it, and a
// tab label is never split inside a word. jsdom has no layout: Playwright.
test.use({ viewport: { width: 390, height: 844 } });

const LONG_LABEL = 'Generate+the+shopping+list+for+the+whole+week';

async function noHorizontalScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
}

/** Box of the text of an element (its content, not the border box). */
function textBox(el: Locator) {
  return el.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const text = range.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    return { text, box, overflowX: node.scrollWidth - node.clientWidth };
  });
}

test('button: a long label wraps between words and the button grows, at 200 % text', async ({
  page,
}) => {
  await page.goto(
    `/iframe.html?id=actions-button--default&viewMode=story&args=label:${LONG_LABEL};icon:!true`,
  );
  await page.locator('.fd-button').first().waitFor();
  await applyTextZoom(page);

  const buttons = await page.locator('button.fd-button').all();
  expect(buttons.length).toBeGreaterThanOrEqual(15);
  for (const button of buttons) {
    const { text, box, overflowX } = await textBox(button);
    expect(overflowX).toBeLessThanOrEqual(0);
    expect(text.left).toBeGreaterThanOrEqual(box.left);
    expect(text.right).toBeLessThanOrEqual(box.right + 0.5);
    expect(text.top).toBeGreaterThanOrEqual(box.top);
    expect(text.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
    expect(box.height).toBeGreaterThanOrEqual(36);
  }
  await noHorizontalScroll(page);
});

test('icon button: grows around its icon, never below 44 px', async ({ page }) => {
  await openStory(page, 'actions-icon-button--default');
  await applyTextZoom(page);
  // A larger icon (the icon follows the text size in some apps) pushes the button out instead of overflowing it.
  await page.addStyleTag({
    content: '.fd-icon-button:not(.fd-icon-button--sm) .fd-icon { width: 64px; height: 64px }',
  });

  const buttons = await page.locator('button.fd-icon-button:not(.fd-icon-button--sm)').all();
  expect(buttons.length).toBeGreaterThan(0);
  for (const button of buttons) {
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(64);
    expect(box.height).toBeGreaterThanOrEqual(64);
    const { overflowX } = await textBox(button);
    expect(overflowX).toBeLessThanOrEqual(0);
  }
  await noHorizontalScroll(page);
});

const LABELS = [
  ['Accueil', 'Tâches', 'Repas', 'Maison', 'Mur'],
  ['Accueil', 'Tâches', 'Repas', 'Maison', 'Paramètres'],
];

for (const labels of LABELS) {
  test(`nav-bar: labels never split inside a word at 200 % text (${labels.at(-1)})`, async ({
    page,
  }) => {
    await openStory(page, 'navigation-navbar--default');
    await applyTextZoom(page);
    const bar = page.locator('fd-nav-bar').first();
    const items = bar.locator('.fd-nav-item__label');
    for (const [i, label] of labels.entries())
      await items.nth(i).evaluate((el, t) => (el.textContent = t), label);

    expect(await items.count()).toBe(5);
    for (const [i, label] of labels.entries()) {
      // Lines of the label, rebuilt from the position of each character: a break inside a word would
      // leave a space between the pieces once the lines are joined.
      const lines = await items.nth(i).evaluate((el) => {
        const node = el.firstChild as Text;
        const range = document.createRange();
        const rows: { top: number; text: string }[] = [];
        for (let c = 0; c < node.length; c++) {
          range.setStart(node, c);
          range.setEnd(node, c + 1);
          const top = Math.round(range.getBoundingClientRect().top);
          const row = rows.find((r) => Math.abs(r.top - top) < 4);
          if (row) row.text += node.data[c];
          else rows.push({ top, text: node.data[c] });
        }
        return rows.map((r) => r.text.trim());
      });
      expect(lines.join(' '), `label « ${label} »`).toBe(label);
      expect(lines.length).toBeLessThanOrEqual(2);
    }
    // The whole name stays in the page, whatever is drawn.
    await expect(bar.getByRole('link', { name: labels.at(-1)! })).toHaveCount(1);
    for (const item of await bar.locator('.fd-nav-item').all()) {
      expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    }
    await noHorizontalScroll(page);
  });
}
