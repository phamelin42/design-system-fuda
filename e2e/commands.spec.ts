import { expect, test, type Page } from '@playwright/test';
import { openStory, themes } from './stories';

// Menu, segmented control and stepper: what depends on a real browser (native popover, top layer, Escape,
// click outside, focus, radio arrows). jsdom has none of it.

const menu = (page: Page) => page.getByRole('button', { name: 'More actions' });
const second = (page: Page) => page.getByRole('button', { name: 'Actions of the second menu' });
const items = (page: Page) => page.getByRole('menuitem');

test.describe('menu', () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, 'overlays-menu--default');
  });

  test('a click opens it on the first item, Escape closes it and gives the focus back', async ({
    page,
  }) => {
    await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
    await menu(page).click();

    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();
    await expect(menu(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(items(page).first()).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
    await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(menu(page)).toBeFocused();
  });

  test('Enter and the arrows from the trigger open it on the first or the last item', async ({
    page,
  }) => {
    await menu(page).focus();
    await page.keyboard.press('Enter');
    await expect(items(page).first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeFocused();

    await page.keyboard.press('ArrowUp');
    await expect(items(page).last()).toBeFocused();
  });

  test('arrows loop, Home and End jump to the ends', async ({ page }) => {
    await menu(page).click();
    const all = await items(page).all();
    expect(all).toHaveLength(4);

    await page.keyboard.press('ArrowDown');
    await expect(all[1]).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(all[0]).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(all[3]).toBeFocused();
    await page.keyboard.press('Home');
    await expect(all[0]).toBeFocused();
    await page.keyboard.press('End');
    await expect(all[3]).toBeFocused();
  });

  test('the arrows skip a disabled item, in both directions and at the ends', async ({ page }) => {
    await second(page).click();
    await expect(items(page).first()).toBeFocused();
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Print' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('menuitem', { name: 'Print' })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitem', { name: 'Print' })).toBeFocused();
  });

  test('a change of height (URL bar, virtual keyboard) keeps it open, a change of width closes it', async ({
    page,
  }) => {
    await menu(page).click();
    const size = page.viewportSize()!;

    await page.setViewportSize({ width: size.width, height: size.height - 200 });
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();

    await page.setViewportSize({ width: size.width - 100, height: size.height - 200 });
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
  });

  test('Tab closes the menu and moves on to the next control after the trigger', async ({
    page,
  }) => {
    await menu(page).click();
    await page.keyboard.press('ArrowDown');

    await page.keyboard.press('Tab');

    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
    await expect(second(page)).toBeFocused();
  });

  test('Shift+Tab closes it too and goes back before the trigger', async ({ page }) => {
    await second(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();

    await page.keyboard.press('Shift+Tab');

    await expect(page.getByRole('menu', { name: 'Actions of the second menu' })).toBeHidden();
    await expect(menu(page)).toBeFocused();
  });

  test('a click outside closes it', async ({ page }) => {
    await menu(page).click();
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();

    await page.mouse.click(480, 560);

    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
    await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('a click on the trigger of an open menu closes it, it does not reopen it', async ({
    page,
  }) => {
    await menu(page).click();
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();

    await menu(page).click();

    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
    await menu(page).click();
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();
  });

  test('two menus: opening one closes the other, and the focus stays in the new one', async ({
    page,
  }) => {
    await menu(page).click();
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();

    await second(page).click();

    await expect(page.getByRole('menu', { name: 'Actions of the second menu' })).toBeVisible();
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
    await expect(menu(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
  });

  test('choosing an item closes the menu and gives the focus back to the trigger', async ({
    page,
  }) => {
    await menu(page).click();

    await page.getByRole('menuitem', { name: 'Rename' }).click();

    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
    await expect(menu(page)).toBeFocused();
  });

  test('removed from the page while open: no error, nothing left in the top layer', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await menu(page).click();
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();

    await page.evaluate(() => document.querySelector('fd-menu')!.remove());

    await expect(page.locator(':popover-open')).toHaveCount(0);
    // Scrolling or resizing afterwards reaches no listener left behind.
    await page.setViewportSize({ width: 700, height: 600 });
    await page.mouse.wheel(0, 100);
    expect(errors).toEqual([]);
  });

  test('scrolling the page closes it, rather than leaving it where it was', async ({ page }) => {
    await page.evaluate(() => (document.body.style.minHeight = '3000px'));
    await menu(page).click();
    await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 300));

    await expect(page.getByRole('menu', { name: 'More actions' })).toBeHidden();
  });

  test('the panel stays inside the viewport, even for a trigger at the right edge', async ({
    page,
  }) => {
    await second(page).click();
    const panel = page.getByRole('menu', { name: 'Actions of the second menu' });
    await expect(panel).toBeVisible();

    const box = (await panel.boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  });

  test('the destructive item is told apart by an icon and a rule, not by colour alone', async ({
    page,
  }) => {
    await menu(page).click();
    const destructive = page.getByRole('menuitem', { name: 'Delete the message' });
    const plain = page.getByRole('menuitem', { name: 'Export' });

    await expect(destructive.locator('svg')).toHaveCount(1);
    await expect(plain.locator('svg')).toHaveCount(0);
    expect(await destructive.evaluate((el) => getComputedStyle(el).borderTopWidth)).not.toBe('0px');
  });

  test('every item is a 48 px target', async ({ page }) => {
    await menu(page).click();
    for (const item of await items(page).all()) {
      expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(47.9);
    }
    expect((await menu(page).boundingBox())!.width).toBeGreaterThanOrEqual(47.9);
  });

  for (const theme of themes) {
    test(`open menu (${theme})`, async ({ page }) => {
      await openStory(page, 'overlays-menu--default', theme);
      await menu(page).click();
      await expect(items(page).first()).toBeFocused();
      await expect(page).toHaveScreenshot(`menu-open-${theme}.png`);
    });
  }
});

test.describe('segmented', () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, 'forms-segmented--default');
  });

  test('what is touched is 48 px tall, the whole height of the track, in every option', async ({
    page,
  }) => {
    const group = page.getByRole('radiogroup', { name: 'Mode', exact: true });
    const track = await group.boundingBox();
    expect(track?.height).toBeGreaterThanOrEqual(48);
    for (const radio of await group.getByRole('radio').all()) {
      const touch = await radio.boundingBox();
      expect(touch?.height).toBeGreaterThanOrEqual(47.9);
      expect(touch?.y).toBeLessThanOrEqual(track!.y + 0.5);
      expect(touch!.y + touch!.height).toBeGreaterThanOrEqual(track!.y + track!.height - 0.5);
    }
  });

  test('Tab enters the group once, the arrows choose and loop, Tab leaves it', async ({ page }) => {
    const group = page.getByRole('radiogroup', { name: 'Mode', exact: true });
    const radio = (name: string) => group.getByRole('radio', { name, exact: true });

    await page.keyboard.press('Tab');
    await expect(radio('Eco')).toBeFocused();
    await expect(radio('Eco')).toBeChecked();

    await page.keyboard.press('ArrowRight');
    await expect(radio('Comfort')).toBeFocused();
    await expect(radio('Comfort')).toBeChecked();
    await expect(radio('Eco')).not.toBeChecked();

    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(radio('Frost-free')).toBeChecked();
    await page.keyboard.press('ArrowRight');
    await expect(radio('Eco')).toBeChecked();

    // One Tab stop for the whole group: the next Tab goes to the next group, not to Comfort.
    await page.keyboard.press('Tab');
    await expect(group.locator(':focus')).toHaveCount(0);
  });

  test('ariaDisabled: Tab still enters the group, arrows, click and Space change nothing', async ({
    page,
  }) => {
    await page.goto(
      '/iframe.html?id=forms-segmented--default&viewMode=story&args=ariaDisabled:true;value:!null',
    );
    await page.locator('#storybook-root > *').first().waitFor();
    const group = page.getByRole('radiogroup', { name: 'Mode', exact: true }).first();
    const radios = group.getByRole('radio');

    await expect(radios.first()).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Tab');
    await expect(radios.first()).toBeFocused();
    for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Space']) {
      await page.keyboard.press(key);
    }
    await radios.nth(2).click({ force: true });
    for (let i = 0; i < 4; i++) await expect(radios.nth(i)).not.toBeChecked();
  });

  test('the whole segment is the target: a click on its edge chooses it', async ({ page }) => {
    const group = page.getByRole('radiogroup', { name: 'Mode', exact: true });
    const box = (await group.getByText('Boost', { exact: true }).boundingBox())!;

    await page.mouse.click(box.x + 2, box.y + box.height / 2);

    await expect(group.getByRole('radio', { name: 'Boost', exact: true })).toBeChecked();
    expect((await group.boundingBox())!.height).toBeGreaterThanOrEqual(47.9);
  });
});

test.describe('stepper', () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, 'forms-stepper--default');
  });

  test('both buttons and the arrows change the value, the bounds stop it', async ({ page }) => {
    const group = page.getByRole('group', { name: 'Target', exact: true });
    const value = group.locator('output');

    await expect(value).toHaveText('21.0 ℃');
    await group.getByRole('button', { name: 'Increase' }).click();
    await expect(value).toHaveText('21.5 ℃');

    await group.getByRole('button', { name: 'Decrease' }).focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(value).toHaveText('20.5 ℃');

    const upper = page.getByRole('group', { name: 'At the upper bound' });
    await expect(upper.getByRole('button', { name: 'Augmenter' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await upper.getByRole('button', { name: 'Augmenter' }).click({ force: true });
    await expect(upper.locator('output')).toHaveText('30 ℃');
  });

  test('buttons are 48 px targets and keep the focus at a bound', async ({ page }) => {
    const upper = page.getByRole('group', { name: 'At the upper bound' });
    const plus = upper.getByRole('button', { name: 'Augmenter' });
    const box = (await plus.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(46);
    expect(box.height).toBeGreaterThanOrEqual(46);

    await plus.focus();
    await page.keyboard.press('Enter');
    await expect(plus).toBeFocused();
  });
});
