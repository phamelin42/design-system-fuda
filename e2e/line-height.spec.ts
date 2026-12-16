import { expect, test } from '@playwright/test';
import { openStory, storyIds } from './stories';
import { applyTextZoom } from './text-zoom';

// WCAG 1.4.4 and 1.4.12: when the text is enlarged (Android text size in the WebView scales `font-size` only),
// the line height must follow, or the lines overlap. `applyTextZoom` doubles every font size and leaves the
// line heights alone: a fixed `px` line height then stays below the font size.

const ROLES = ['display', 'title-1', 'title-2', 'title-3', 'body-lg', 'body', 'label', 'caption'];

test('type roles: the line height grows with the text, in proportion', async ({ page }) => {
  await openStory(page, 'actions-button--default');
  await page.evaluate((roles) => {
    const host = document.createElement('div');
    host.id = 'roles';
    host.setAttribute('data-role-sample', '');
    host.innerHTML = [...roles, 'plain'].map((r) => `<p class="${r}">Hamburgefonstiv</p>`).join('');
    (document.querySelector('#storybook-root') ?? document.body).append(host);
  }, ROLES);

  const read = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('#roles p')).map((el) => {
        const cs = getComputedStyle(el);
        return {
          cls: el.className,
          fs: parseFloat(cs.fontSize),
          lh: parseFloat(cs.lineHeight),
        };
      }),
    );

  const before = await read();
  expect(before.map((r) => r.cls)).toEqual(expect.arrayContaining([...ROLES, 'plain']));
  await applyTextZoom(page);
  const after = await read();

  for (const [i, b] of before.entries()) {
    const a = after[i];
    expect(a.fs, `${b.cls} font size`).toBeCloseTo(b.fs * 2, 1);
    expect(a.lh, `${b.cls} line height >= font size`).toBeGreaterThanOrEqual(a.fs);
    expect(a.lh, `${b.cls} line height follows the text`).toBeCloseTo(b.lh * 2, 0);
  }
});

test.describe('every text of every component keeps a line height >= its font size at 200 % text', () => {
  for (const id of storyIds) {
    test(id, async ({ page }) => {
      await openStory(page, id);
      await applyTextZoom(page);
      const bad = await page.evaluate(() => {
        const root = document.querySelector('#storybook-root') ?? document.body;
        const found: string[] = [];
        for (const el of [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))]) {
          const hasText = Array.from(el.childNodes).some(
            (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim() !== '',
          );
          if (!hasText) continue;
          const cs = getComputedStyle(el);
          const fs = parseFloat(cs.fontSize);
          const lh = cs.lineHeight === 'normal' ? fs * 1.2 : parseFloat(cs.lineHeight);
          if (lh < fs) found.push(`${el.tagName}.${el.className} font ${fs}px line ${lh}px`);
        }
        return found;
      });
      expect(bad).toEqual([]);
    });
  }
});
