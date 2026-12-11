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

// `flex: none` on the entries: without it they stretch in a tall rail and are squeezed in a short one,
// and the 14 px / 48 px thresholds above still pass. Both cases are measured, in the same story.
for (const height of [150, 600]) {
  test(`nav-bar rail of ${height}px: entries keep the height of their content`, async ({
    page,
  }) => {
    await page.goto(
      '/iframe.html?id=navigation-navbar--default&viewMode=story&args=orientation:rail',
    );
    const rail = page.locator('fd-nav-bar').first();
    await rail.waitFor();
    await rail
      .locator('..')
      .evaluate((el, h) => ((el as HTMLElement).style.height = `${h}px`), height);

    const sizes = await rail.evaluate((el) => {
      const nav = el.querySelector('.fd-nav-bar__nav')!;
      const items = [...nav.querySelectorAll<HTMLElement>('.fd-nav-item')];
      return {
        overflows: nav.scrollHeight > nav.clientHeight,
        navHeight: nav.clientHeight,
        heights: items.map((item) => item.getBoundingClientRect().height),
        // Height of the content (padding included) that an entry needs to show its icon and label.
        needed: items.map((item) => {
          const style = getComputedStyle(item);
          const children = [...item.children] as HTMLElement[];
          const gap = parseFloat(style.rowGap) || 0;
          return (
            children.reduce((sum, c) => sum + c.getBoundingClientRect().height, 0) +
            gap * (children.length - 1) +
            parseFloat(style.paddingTop) +
            parseFloat(style.paddingBottom)
          );
        }),
      };
    });

    sizes.heights.forEach((h, i) => expect(h).toBeGreaterThanOrEqual(sizes.needed[i] - 1));
    if (height === 150) {
      // Short rail: the entries overflow and the nav scrolls instead of squeezing them.
      expect(sizes.overflows).toBe(true);
    } else {
      // Tall rail: the entries do not stretch to fill it.
      const total = sizes.heights.reduce((sum, h) => sum + h, 0);
      expect(total).toBeLessThan(sizes.navHeight * 0.8);
      sizes.heights.forEach((h, i) => expect(h).toBeLessThanOrEqual(sizes.needed[i] + 12));
    }
  });
}
