import { expect, test, type Page } from '@playwright/test';
import { openStory, themes } from './stories';

// Contrast of what 0.5.0 changed on purpose: the filled icon of the active tab on its pill (3:1, WCAG 1.4.11),
// and the 32 % scrim, behind which the page must stay readable but visibly apart from the sheet.

type Rgba = [number, number, number, number];

/** Parses the `rgb()`, `rgba()` and `color(srgb …)` forms a browser may return. */
function parse(value: string): Rgba {
  const n = value.match(/[\d.]+/g)!.map(Number);
  if (value.startsWith('color(')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1];
  return [n[0], n[1], n[2], n[3] ?? 1];
}
function over([r, g, b, a]: Rgba, [br, bg, bb]: Rgba): Rgba {
  return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1];
}
function luminance([r, g, b]: Rgba): number {
  const f = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a: Rgba, b: Rgba): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

async function colors(page: Page, selector: string, props: string[]) {
  return page
    .locator(selector)
    .first()
    .evaluate((el, props) => {
      const style = getComputedStyle(el);
      return props.map((p) => style.getPropertyValue(p));
    }, props);
}

for (const theme of themes) {
  test(`nav-bar (${theme}): the filled icon of the active tab is 3:1 on its pill, outline hidden`, async ({
    page,
  }) => {
    await openStory(page, 'navigation-navbar--default', theme);
    // Colors come out of the transition of the pill: wait until nothing runs.
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== 'running'),
    );
    const active = '.fd-nav-item[aria-current="page"]';
    const [fill] = await colors(page, `${active} .fd-nav-item__solid`, ['color']);
    const [pill] = await colors(page, `${active} .fd-nav-item__icon`, ['background-color']);
    const [cut] = await colors(page, `${active} .fd-nav-item__solid .fd-icon__cut`, ['stroke']);
    expect(ratio(parse(fill), parse(pill))).toBeGreaterThanOrEqual(3);
    // The details are cut out in the color of the pill.
    expect(parse(cut)).toEqual(parse(pill));
    expect(await page.locator(`${active} .fd-nav-item__solid`).first().isVisible()).toBe(true);
    expect(await page.locator(`${active} .fd-nav-item__outline`).first().isVisible()).toBe(false);
    // The inactive tabs keep the outline only.
    const inactive = page.locator('.fd-nav-item:not([aria-current="page"])').first();
    expect(await inactive.locator('.fd-nav-item__solid').isVisible()).toBe(false);
    expect(await inactive.locator('.fd-nav-item__outline').isVisible()).toBe(true);
  });

  test(`scrim (${theme}): 32 %, the sheet stays clearly apart from the dimmed page`, async ({
    page,
  }) => {
    await openStory(page, 'overlays-sheet--default', theme);
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== 'running'),
    );
    const backdrop = await page.locator('dialog.fd-sheet').evaluate((el) => {
      return getComputedStyle(el, '::backdrop').backgroundColor;
    });
    const scrim = parse(backdrop);
    expect(scrim[3]).toBeCloseTo(0.32, 1);
    // Night: a black scrim; the former pale violet one barely dimmed the content behind it.
    if (theme === 'dark') expect(scrim.slice(0, 3)).toEqual([0, 0, 0]);
    const [surface, raised] = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      const probe = document.createElement('div');
      document.body.appendChild(probe);
      const resolve = (token: string) => {
        probe.style.backgroundColor = `var(--${token})`;
        return getComputedStyle(probe).backgroundColor;
      };
      const result = [resolve('surface'), resolve('surface-raised')];
      probe.remove();
      void root;
      return result;
    });
    const dimmed = over(scrim, parse(surface));
    // The sheet must not melt into the page behind it: its edge is told by the shadow and the rim, and its
    // fill by this ratio.
    const apart = ratio(parse(raised), dimmed);
    console.log(`scrim ${theme}: sheet / dimmed page = ${apart.toFixed(2)}`);
    expect(apart).toBeGreaterThanOrEqual(1.15);
  });
}
