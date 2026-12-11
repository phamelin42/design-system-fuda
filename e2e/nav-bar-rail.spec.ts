import { expect, test } from '@playwright/test';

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
      return {
        overflows: nav.scrollHeight > nav.clientHeight,
        heights: [...nav.querySelectorAll<HTMLElement>('.fd-nav-item')].map(
          (item) => item.getBoundingClientRect().height,
        ),
      };
    });

    // An entry is 60 px high (76 px for the one whose label wraps). Squeezed it drops to ~48 px (or less), stretched
    // it grows with the rail (~110 px at 600 px): both leave this window.
    for (const h of sizes.heights) {
      expect(h).toBeGreaterThanOrEqual(58);
      expect(h).toBeLessThanOrEqual(80);
    }
    // Short rail: the entries overflow and the nav scrolls instead of squeezing them.
    expect(sizes.overflows).toBe(height === 150);
  });
}
