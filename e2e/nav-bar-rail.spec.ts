import { expect, test } from '@playwright/test';
import { openStory } from './stories';

// jsdom has no layout: what depends on geometry is checked here.

test('nav-bar rail: fills the height of its container, entries keep their label', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=navigation-navbar--default&viewMode=story&args=orientation:rail',
  );
  await page.locator('fd-nav-bar').first().waitFor();

  const frame = page.locator('fd-nav-bar').first().locator('..');
  const rail = page.locator('fd-nav-bar').first();
  const [frameBox, railBox] = await Promise.all([
    frame.evaluate((el) => el.clientHeight),
    rail.boundingBox(),
  ]);
  // The border and the background run from top to bottom, not only down to the last entry.
  expect(railBox!.height).toBeGreaterThanOrEqual(frameBox - 1);

  for (const label of await rail.locator('.fd-nav-item__label').all()) {
    expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(14);
  }
  for (const item of await rail.locator('.fd-nav-item').all()) {
    expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  }
});
