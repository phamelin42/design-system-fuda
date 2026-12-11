import type { Locator } from '@playwright/test';

/**
 * Whether the element draws an ellipsis ("…"): its pixels are compared with the same element cut hard
 * (no `line-clamp`, no `text-overflow`, two lines of height). Reading the computed CSS would only prove the
 * rule is written, not that Chromium renders the "…" (a `-webkit-box` ignores `text-overflow` on some lines, a
 * block ignores `line-clamp`).
 */
export async function ellipsisDrawn(el: Locator): Promise<boolean> {
  const drawn = await el.screenshot({ animations: 'disabled' });
  const previous = await el.evaluate((node: HTMLElement) => {
    const before = node.getAttribute('style');
    node.style.cssText +=
      ';display:block!important;-webkit-line-clamp:none!important;text-overflow:clip!important;max-block-size:2lh!important';
    return before;
  });
  const cut = await el.screenshot({ animations: 'disabled' });
  await el.evaluate((node: HTMLElement, before) => {
    if (before === null) node.removeAttribute('style');
    else node.setAttribute('style', before);
  }, previous);
  return !drawn.equals(cut);
}
