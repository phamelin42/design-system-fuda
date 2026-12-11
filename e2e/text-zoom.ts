import type { Page } from '@playwright/test';

/**
 * Simulates the system text size of Android (WebView `textZoom`): Chromium has no switch for it, so
 * `html { font-size: 200% }` (rem) is not enough, Fuda writing its text sizes in px. The computed font size
 * of every element of the page is read, then written back multiplied by `factor` (inline, `!important`):
 * reading the computed value avoids parsing the stylesheets (a `font` shorthand holding a `var()` is opaque to
 * the CSSOM). The page is also cleared of its Storybook padding, so that the viewport width is the width of
 * the component. Only the elements present when it is called are zoomed: call it once the story is rendered.
 */
export async function applyTextZoom(page: Page, factor = 2) {
  await page.addStyleTag({
    content: 'html { font-size: 200% } .sb-main-padded { padding: 0 !important }',
  });
  await page.evaluate((k) => {
    const root = document.querySelector('#storybook-root') ?? document.body;
    const all = [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))] as HTMLElement[];
    const sizes = all.map((el) => parseFloat(getComputedStyle(el).fontSize));
    all.forEach((el, i) => el.style.setProperty('font-size', `${sizes[i] * k}px`, 'important'));
  }, factor);
  await page.evaluate(() => document.fonts.ready);
}
