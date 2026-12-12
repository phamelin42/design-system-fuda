import { expect, test } from '@playwright/test';
import { openStory } from './stories';

test('icon: the cut-out details of a filled icon stay visible in forced colors', async ({
  browser,
}) => {
  const context = await browser.newContext({ forcedColors: 'active' });
  const page = await context.newPage();
  await openStory(page, 'navigation-navbar--default', 'dark');
  const stroke = await page
    .locator('.fd-nav-item[aria-current="page"] .fd-nav-item__solid .fd-icon__cut')
    .first()
    .evaluate((el) => getComputedStyle(el).stroke);
  // `Canvas` in forced colors: the system background, i.e. what the icon is cut out of.
  const canvas = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'Canvas';
    document.body.appendChild(probe);
    return getComputedStyle(probe).backgroundColor;
  });
  expect(stroke).toBe(canvas);
  await context.close();
});
