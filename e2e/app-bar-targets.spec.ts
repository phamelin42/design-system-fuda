import { expect, test } from '@playwright/test';
import { openStory } from './stories';

test('app-bar: 2 rem between two direct children of the actions, and each is at least 48 px high', async ({
  page,
}) => {
  await openStory(page, 'navigation-appbar--default');
  const m = await page.evaluate(() => {
    const actions = document.querySelector('.fd-app-bar__actions')!;
    actions.innerHTML =
      '<button type="button" style="all:unset;inline-size:48px;block-size:48px"></button>' +
      '<a href="#x" style="display:inline-block;inline-size:60px;block-size:20px">Lien</a>' +
      '<div style="inline-size:40px;block-size:10px"></div>';
    const [a, b, c] = [...actions.children].map((el) => el.getBoundingClientRect());
    return { gap1: b.left - a.right, gap2: c.left - b.right, h: [a, b, c].map((r) => r.height) };
  });
  expect(m.gap1).toBe(32);
  expect(m.gap2).toBe(32);
  expect(Math.min(...m.h)).toBeGreaterThanOrEqual(48);
});
