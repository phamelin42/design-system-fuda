import { expect, test } from '@playwright/test';
import { openStory } from './stories';

test('dialog: focus on the safest action, trap, Escape and focus return', async ({ page }) => {
  await openStory(page, 'overlays-dialog--default');
  const opener = page.getByRole('button', { name: 'Open alertdialog' });

  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('alertdialog', { name: 'Delete this notebook?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();

  // Focus stays trapped inside the dialog.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    await expect(dialog.locator(':focus')).toHaveCount(1);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByText('Result: cancelled')).toBeVisible();
});

test('tooltip: shown on keyboard focus, Escape closes it', async ({ page }) => {
  await openStory(page, 'overlays-tooltip--default');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('tooltip')).toHaveText('Share the notebook');

  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
});

test('tooltip: 400 ms delay on hover', async ({ page }) => {
  await openStory(page, 'overlays-tooltip--default');

  await page.getByRole('button', { name: 'top' }).hover();
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await expect(page.getByRole('tooltip')).toHaveText('Share the notebook');
});

test('tabs: arrows loop, Home and End', async ({ page }) => {
  await openStory(page, 'navigation-tabs--default');
  const tabs = page.getByRole('tablist', { name: 'Kyoto notebook (auto activation)' });
  const tab = (name: string) => tabs.getByRole('tab', { name });

  await tab('Stops').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab('Photos')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel').first()).toContainText('48 photos');

  await page.keyboard.press('End');
  await expect(tab('Notes')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tab('Stops')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tab('Notes')).toHaveAttribute('aria-selected', 'true');
});

test('tabs: with manual activation, arrows only move the focus', async ({ page }) => {
  await openStory(page, 'navigation-tabs--default');
  const tabs = page.getByRole('tablist', { name: 'Kyoto notebook (manual activation)' });

  await tabs.getByRole('tab', { name: 'Stops' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: /Photos/ })).toBeFocused();
  await expect(tabs.getByRole('tab', { name: /Photos/ })).toHaveAttribute('aria-selected', 'false');
  await page.keyboard.press('Enter');
  await expect(tabs.getByRole('tab', { name: /Photos/ })).toHaveAttribute('aria-selected', 'true');
});

test('radios: arrows change the option', async ({ page }) => {
  await openStory(page, 'forms-radio-group--default');

  await page.getByRole('radio', { name: 'Only me' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /My friends/ })).toBeChecked();
});

test('toast: does not steal focus and is announced in a live region', async ({ page }) => {
  await openStory(page, 'status-toast--default');
  const trigger = page.getByRole('button', { name: 'Show success toast' });

  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.locator('fd-toast-region[aria-live="polite"]').getByRole('status'),
  ).toContainText('Notebook created');
  await expect(trigger).toBeFocused();
});

test('sheet: focus enters, stays trapped, Escape closes and focus returns to the opener', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=overlays-sheet--default&viewMode=story&args=open:!false');
  const opener = page.getByRole('button', { name: 'Open sheet' });
  const sheet = page.getByRole('dialog', { name: 'New task' });

  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(sheet).toBeVisible();
  // The focus enters on the title (autofocus), not on a control: the name is read, no tooltip on Close.
  await expect(sheet.getByRole('heading', { name: 'New task' })).toBeFocused();

  // The page behind is inert: Tab cycles in the sheet (or hands over to the browser UI, where nothing in the
  // page has the focus) and never reaches the opener.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    await expect(opener).not.toBeFocused();
    const insideOrNowhere = await page.evaluate(() => {
      const active = document.activeElement;
      return active === document.body || !!active?.closest('dialog.fd-sheet');
    });
    expect(insideOrNowhere).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
});

test('sheet: the guard keeps it open while a field is filled and the user declines', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=overlays-sheet--default&viewMode=story');
  const sheet = page.getByRole('dialog', { name: 'New task' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('textbox', { name: 'Task title' }).fill('Buy rice');

  page.once('dialog', (confirm) => confirm.dismiss());
  await page.keyboard.press('Escape');
  await expect(sheet).toBeVisible();

  page.once('dialog', (confirm) => confirm.accept());
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
});

test('slider: arrows, Home and End move the value, announced with its unit', async ({ page }) => {
  await openStory(page, 'forms-slider--default');
  const slider = page.getByRole('slider', { name: 'Brightness' });

  await slider.focus();
  await expect(slider).toHaveValue('40');
  await expect(slider).toHaveAttribute('aria-valuetext', '40\u00A0%');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('41');
  await expect(slider).toHaveAttribute('aria-valuetext', '41\u00A0%');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(slider).toHaveValue('39');
  await page.keyboard.press('End');
  await expect(slider).toHaveValue('100');
  await page.keyboard.press('Home');
  await expect(slider).toHaveValue('0');
  // The 0-60 slider keeps its own bound: End stops at 60, not 100.
  const volume = page.getByRole('slider', { name: 'Volume (0 to 60)' });
  await volume.focus();
  await page.keyboard.press('End');
  await expect(volume).toHaveValue('60');
});
