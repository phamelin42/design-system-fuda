import { expect, test, type Locator } from '@playwright/test';
import { openStory } from './stories';

// Landscape phone with a 48 px cutout on each side (what Android reports through `safe-area-inset-*`, and
// what an app forwards in `--fd-safe-left` / `--fd-safe-right`).
test.use({ viewport: { width: 844, height: 390 } });

const INSET = 48;

async function withInsets(page: import('@playwright/test').Page, id: string) {
  await openStory(page, id);
  await page.addStyleTag({
    content:
      ':root { --fd-safe-left: 48px; --fd-safe-right: 48px } .sb-main-padded { padding: 0 !important }',
  });
}

async function clearOfTheEdges(first: Locator, last: Locator) {
  expect((await first.boundingBox())!.x).toBeGreaterThanOrEqual(INSET);
  const end = (await last.boundingBox())!;
  expect(844 - (end.x + end.width)).toBeGreaterThanOrEqual(INSET);
}

test('app-bar: back button and actions keep clear of the cutouts', async ({ page }) => {
  await withInsets(page, 'navigation-appbar--default');
  const bar = page.locator('fd-app-bar').first();
  await clearOfTheEdges(bar.locator('button').first(), bar.locator('button').last());
});

test('nav-bar: first and last tab keep clear of the cutouts', async ({ page }) => {
  await withInsets(page, 'navigation-navbar--default');
  const bar = page.locator('fd-nav-bar').first();
  await clearOfTheEdges(bar.locator('a').first(), bar.locator('a').last());
});

test('nav-bar rail: entries keep clear of the left cutout', async ({ page }) => {
  await openStory(page, 'navigation-navbar--default');
  await page.goto(
    '/iframe.html?id=navigation-navbar--default&viewMode=story&args=orientation:rail',
  );
  await page.locator('fd-nav-bar').first().waitFor();
  await page.addStyleTag({
    content:
      ':root { --fd-safe-left: 48px; --fd-safe-right: 48px } .sb-main-padded { padding: 0 !important }',
  });
  const rail = page.locator('fd-nav-bar').first();
  expect((await rail.locator('a').first().boundingBox())!.x).toBeGreaterThanOrEqual(INSET);
});

test('sheet: body keeps clear of the cutouts', async ({ page }) => {
  await withInsets(page, 'overlays-sheet--default');
  const body = page.locator('.fd-sheet__body');
  await body.waitFor();
  const [padLeft, padRight] = await body.evaluate((el) => {
    const s = getComputedStyle(el);
    return [parseFloat(s.paddingLeft), parseFloat(s.paddingRight)];
  });
  expect(padLeft).toBeGreaterThanOrEqual(INSET);
  expect(padRight).toBeGreaterThanOrEqual(INSET);
});

test('nav-bar: the focus ring of the first and last tab stays on screen', async ({ page }) => {
  await openStory(page, 'navigation-navbar--default');
  await page.addStyleTag({ content: '.sb-main-padded { padding: 0 !important }' });
  const bar = page.locator('fd-nav-bar').first();
  for (const tab of [bar.locator('a').first(), bar.locator('a').last()]) {
    await tab.focus();
    const rects = await tab.evaluate((el) => {
      const outer = el.getBoundingClientRect();
      const shadow = getComputedStyle(el).boxShadow;
      return { left: outer.left, right: outer.right, vw: innerWidth, shadow };
    });
    // Every shadow of the ring is inset: an outer one would be drawn past the tab, off the screen.
    expect(rects.shadow).toContain('inset');
  }
});
