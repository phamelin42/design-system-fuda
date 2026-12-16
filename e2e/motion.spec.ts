import { expect, test } from '@playwright/test';
import { openStory } from './stories';

async function showToast(page: import('@playwright/test').Page) {
  await openStory(page, 'status-toast--default');
  await page.getByRole('button', { name: 'Show success toast' }).click();
  return page.locator('.fd-toast').first();
}

const animationOf = (toast: import('@playwright/test').Locator) =>
  toast.evaluate((el) => getComputedStyle(el).animationName);

test('toast: "uchi" entrance by default', async ({ page }) => {
  expect(await animationOf(await showToast(page))).toBe('fd-uchi');
});

const sheetAnimation = async (page: import('@playwright/test').Page) => {
  await page.goto('/iframe.html?id=overlays-sheet--default&viewMode=story');
  const sheet = page.locator('.fd-sheet[open]');
  await sheet.waitFor();
  return sheet.evaluate((el) => getComputedStyle(el).animationName);
};

test('sheet: slides up from the bottom by default', async ({ page }) => {
  expect(await sheetAnimation(page)).toBe('fd-sheet-in');
});

const skeletonAnimation = async (page: import('@playwright/test').Page) => {
  await openStory(page, 'status-skeleton--default');
  return page
    .locator('.fd-skeleton')
    .first()
    .evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.animationName, style.animationDuration, style.animationIterationCount];
    });
};

test('skeleton: pulses without end by default', async ({ page }) => {
  expect(await skeletonAnimation(page)).toEqual(['fd-pulse', '1.6s', 'infinite']);
});

test.describe('prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('sheet: plain fade instead of the slide', async ({ page }) => {
    expect(await sheetAnimation(page)).toBe('fd-fade');
  });

  test('toast: plain fade instead of "uchi"', async ({ page }) => {
    expect(await animationOf(await showToast(page))).toBe('fd-fade');
  });

  test('spinner: opacity pulse instead of the opening petals', async ({ page }) => {
    await openStory(page, 'actions-spinner--default');
    const petal = page.locator('.fd-spinner__petal').first();
    expect(await petal.evaluate((el) => getComputedStyle(el).animationName)).toBe('fd-pulse');
  });

  test('skeleton: the pulse is cut (1 ms, played once), the placeholder stays still', async ({
    page,
  }) => {
    expect(await skeletonAnimation(page)).toEqual(['fd-pulse', '0.001s', '1']);
  });
});
