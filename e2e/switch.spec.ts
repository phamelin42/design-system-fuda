import { expect, test } from '@playwright/test';
import { openStory } from './stories';

// The native checkbox of the switch used to be 28 px high and under the track: the real touch target was 28 px
// and Playwright could not click it without `force`. It now covers the whole control, on top and transparent.
test('switch: the native checkbox covers a 48 px target and is clicked without force', async ({
  page,
}) => {
  await openStory(page, 'forms-switch--default');
  const toggle = page.getByRole('switch', { name: 'Offline mode' });
  const box = (await toggle.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(48);
  const track = (await page.locator('.fd-switch__track').first().boundingBox())!;
  // It spans the whole track, not only a corner of it.
  expect(box.x).toBeLessThanOrEqual(track.x);
  expect(box.x + box.width).toBeGreaterThanOrEqual(track.x + track.width);

  await expect(toggle).not.toBeChecked();
  await toggle.click(); // no `force`: nothing covers it
  await expect(toggle).toBeChecked();
  // A click on the track itself, or on the label text, toggles too.
  // (By coordinates: the checkbox sits on top of them, so Playwright would not "click the track".)
  const center = async (selector: string) => {
    const b = (await page.locator(selector).first().boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  await center('.fd-switch__track');
  await expect(toggle).not.toBeChecked();
  await page.getByText('Offline mode', { exact: true }).hover(); // the label text is under the checkbox too
  const label = (await page.getByText('Offline mode', { exact: true }).boundingBox())!;
  await page.mouse.click(label.x + label.width / 2, label.y + label.height / 2);
  await expect(toggle).toBeChecked();
});

test('switch: the focus ring stays drawn on the track', async ({ page }) => {
  await openStory(page, 'forms-switch--default');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('switch', { name: 'Offline mode' })).toBeFocused();
  const shadow = await page
    .locator('.fd-switch__track')
    .first()
    .evaluate((el) => getComputedStyle(el).boxShadow);
  expect(shadow).not.toBe('none');
  expect(shadow.length).toBeGreaterThan(40); // the focus ring adds a layer to the border
});

test('switch: aria-disabled stays focusable by Tab, ignores Space and click', async ({ page }) => {
  await openStory(page, 'forms-switch--default');
  const soft = page.getByRole('switch', { name: 'Beta (focusable, unavailable)' });
  await expect(soft).toHaveAttribute('aria-disabled', 'true');
  let tabs = 0;
  while (!(await soft.evaluate((el) => el === document.activeElement)) && tabs++ < 10) {
    await page.keyboard.press('Tab');
  }
  await expect(soft).toBeFocused();
  await page.keyboard.press('Space');
  await expect(soft).not.toBeChecked();
  await soft.click({ force: true }); // Playwright treats aria-disabled as not actionable
  await expect(soft).not.toBeChecked();
  expect(await soft.evaluate((el) => getComputedStyle(el.parentElement!).cursor)).toBe(
    'not-allowed',
  );
});
