import { expect, test } from '@playwright/test';
import { openStory } from './stories';

// jsdom has no fonts: the real glyph widths are measured in the browser.

test('degree sign: drawn by the system font, not by the small circle of Zen Maru Gothic', async ({
  page,
}) => {
  await openStory(page, 'forms-slider--default');
  const widths = await page.evaluate(async () => {
    const measure = (family: string) => {
      const span = document.createElement('span');
      span.style.cssText = `position:absolute;white-space:pre;font:500 32px ${family}`;
      span.textContent = '°';
      document.body.append(span);
      const width = span.getBoundingClientRect().width;
      span.remove();
      return width;
    };
    // Measured once for the font of the page (token) and once for Zen Maru Gothic alone.
    const stack = getComputedStyle(document.documentElement).getPropertyValue('--font-text');
    const used = measure(stack);
    await document.fonts.ready;
    return { token: Math.max(used, measure(stack)), zen: measure('"Zen Maru Gothic"') };
  });
  expect(widths.token).toBeLessThan(widths.zen);
  // The letter after it stays attached: "160 °C" is not "160 ˚ C".
  expect(widths.token).toBeLessThan(32 * 0.6);
});
