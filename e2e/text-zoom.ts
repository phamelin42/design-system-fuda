import type { Page } from '@playwright/test';

/**
 * Simulates the system text size of Android (WebView `textZoom`): Chromium has no switch for it, so
 * `html { font-size: 200% }` (rem) is not enough, Fuda writing its text sizes in px. Every px font size of
 * the loaded stylesheets is multiplied by `factor` through an extra `!important` rule, and the page is
 * cleared of its Storybook padding so that the viewport width is the width of the component.
 */
export async function applyTextZoom(page: Page, factor = 2) {
  await page.addStyleTag({
    content: 'html { font-size: 200% } .sb-main-padded { padding: 0 !important }',
  });
  await page.evaluate((k) => {
    const rules: string[] = [];
    const walk = (list: CSSRuleList) => {
      for (const rule of Array.from(list)) {
        if (rule instanceof CSSStyleRule) {
          const style = rule.style;
          // `font` with a var() inside leaves the longhands empty: read the size from the shorthand.
          const size =
            style.fontSize ||
            /(?:^|\s)(\d+(?:\.\d+)?px)(?:\/|\s|$)/.exec(style.getPropertyValue('font'))?.[1];
          const px = size && /^(\d+(?:\.\d+)?)px$/.exec(size);
          if (px)
            rules.push(`${rule.selectorText} { font-size: ${Number(px[1]) * k}px !important }`);
        } else if ('cssRules' in rule) {
          walk((rule as CSSGroupingRule).cssRules);
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        walk(sheet.cssRules);
      } catch {
        /* cross-origin sheet: nothing of Fuda */
      }
    }
    const style = document.createElement('style');
    style.textContent = rules.join('\n');
    document.head.append(style);
  }, factor);
  await page.evaluate(() => document.fonts.ready);
}
