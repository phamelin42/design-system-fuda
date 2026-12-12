import { expect, test, type Page } from '@playwright/test';

// Dragging the handle or the header down closes the sheet through the same `canClose` guard as the close
// button and Escape. The story's guard asks `confirm()` when the title field is filled.
test.use({ viewport: { width: 390, height: 844 } });

const STORY = '/iframe.html?id=overlays-sheet--default&viewMode=story&args=open:!false';

async function openSheet(page: Page) {
  await page.goto(STORY);
  await page.getByRole('button', { name: 'Open sheet' }).click();
  await expect(page.getByRole('dialog', { name: 'New task' })).toBeVisible();
  // Wait for the entrance animation: the sheet is dragged from its resting place.
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running'),
  );
}

const sheet = (page: Page) => page.locator('dialog.fd-sheet');
const translateY = (page: Page) =>
  sheet(page).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);

/** Presses on the middle of `zone`, pulls it down by `distance` px in steps, and optionally releases. */
async function pull(page: Page, zone: string, distance: number, release = true) {
  const box = (await page.locator(zone).first().boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + Math.min(box.height / 2, 20);
  await page.mouse.move(x, y);
  await page.mouse.down();
  // Slow enough (150 ms) for a long pull not to count as a flick: the distance rule is what is tested.
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(x, y + (distance * i) / 10);
    await page.waitForTimeout(15);
  }
  if (release) await page.mouse.up();
}

for (const zone of ['.fd-sheet__handle', '.fd-sheet__title']) {
  test(`sheet: pulling ${zone} down closes it`, async ({ page }) => {
    await openSheet(page);
    await pull(page, zone, 300);
    await expect(sheet(page)).toBeHidden();
  });
}

test('sheet: the sheet follows the pointer while it is pulled, and only downwards', async ({
  page,
}) => {
  await openSheet(page);
  await pull(page, '.fd-sheet__handle', 80, false);
  expect(await translateY(page)).toBeCloseTo(80, 0);
  await page.mouse.move(195, 10); // above the start: the sheet does not go up
  expect(await translateY(page)).toBe(0);
  await page.mouse.up();
  await expect(sheet(page)).toBeVisible();
});

test('sheet: a short pull gives the sheet back', async ({ page }) => {
  await openSheet(page);
  await pull(page, '.fd-sheet__handle', 15);
  await expect(sheet(page)).toBeVisible();
  await expect.poll(() => translateY(page)).toBe(0);
});

test('sheet: a guard that refuses brings the sheet back in place, still open', async ({ page }) => {
  await openSheet(page);
  await page.getByLabel('Task title').fill('A draft');
  const asked: string[] = [];
  page.on('dialog', async (dialog) => {
    asked.push(dialog.message());
    await dialog.dismiss(); // « Discard this task? » → no
  });
  await pull(page, '.fd-sheet__handle', 300);
  await expect.poll(() => asked.length).toBe(1);
  await expect(sheet(page)).toBeVisible();
  await expect.poll(() => translateY(page)).toBe(0);
  await expect(page.getByLabel('Task title')).toHaveValue('A draft');
});

test('sheet: a guard that accepts closes it after the pull', async ({ page }) => {
  await openSheet(page);
  await page.getByLabel('Task title').fill('A draft');
  page.on('dialog', (dialog) => dialog.accept());
  await pull(page, '.fd-sheet__title', 300);
  await expect(sheet(page)).toBeHidden();
});

test('sheet: dragging in the body scrolls it, the sheet does not move', async ({ page }) => {
  await openSheet(page);
  await page.getByLabel('Task title').fill('');
  await pull(page, '.fd-sheet__body', 200, false);
  expect(await translateY(page)).toBe(0);
  await page.mouse.up();
  await expect(sheet(page)).toBeVisible();
});

test('sheet: the handle is decorative and the close button stays the keyboard way out', async ({
  page,
}) => {
  await openSheet(page);
  const handle = page.locator('.fd-sheet__handle');
  await expect(handle).toHaveAttribute('aria-hidden', 'true');
  expect(await handle.getAttribute('role')).toBeNull();
  expect(await handle.getAttribute('tabindex')).toBeNull();
  await page.getByRole('button', { name: 'Fermer' }).focus();
  await page.keyboard.press('Enter');
  await expect(sheet(page)).toBeHidden();
});

test('sheet: with reduced motion the sheet does not follow the pointer, but a long pull still closes it', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSheet(page);
  await pull(page, '.fd-sheet__handle', 150, false);
  expect(await translateY(page)).toBe(0);
  await page.mouse.up();
  await expect(sheet(page)).toBeHidden();
});

// A mouse drag proves nothing about touch: without `touch-action: none` on the grip, the browser takes the
// gesture for a pan and cancels the pointer after a couple of moves (found in review; the mouse tests stayed green).
test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('sheet: the handle and the header opt out of browser panning', async ({ page }) => {
    await openSheet(page);
    for (const zone of ['.fd-sheet__handle', '.fd-sheet__head']) {
      expect(
        await page.locator(zone).evaluate((el) => getComputedStyle(el).touchAction),
        zone,
      ).toBe('none');
    }
  });

  async function touchPull(page: Page, zone: string, distance: number) {
    const box = (await page.locator(zone).first().boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + Math.min(box.height / 2, 10);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y: y + (distance * i) / 10 }],
      });
      await page.waitForTimeout(20);
    }
    return () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('sheet: a real touch drag follows the finger to the end and closes it', async ({ page }) => {
    await openSheet(page);
    const end = await touchPull(page, '.fd-sheet__handle', 300);
    // Still following after many moves: a cancelled pointer would have frozen it early.
    expect(await translateY(page)).toBeGreaterThan(250);
    await end();
    await expect(sheet(page)).toBeHidden();
  });
});

test('app-bar: 2 rem between two direct children of the actions, and each is at least 48 px high', async ({
  page,
}) => {
  await openStory(page, 'navigation-appbar--default');
  const m = await page.evaluate(() => {
    const actions = document.querySelector('.fd-app-bar__actions')!;
    actions.innerHTML =
      '<button type="button" style="all:unset;inline-size:48px;block-size:48px"></button>' +
      '<a href="#x" style="display:inline-block;inline-size:60px;block-size:20px">Lien</a>' +
      '<div style="inline-size:40px;block-size:10px"></div>';
    const [a, b, c] = [...actions.children].map((el) => el.getBoundingClientRect());
    return { gap1: b.left - a.right, gap2: c.left - b.right, h: [a, b, c].map((r) => r.height) };
  });
  expect(m.gap1).toBe(32);
  expect(m.gap2).toBe(32);
  expect(Math.min(...m.h)).toBeGreaterThanOrEqual(48);
});

test('icon: the cut-out details of a filled icon stay visible in forced colors', async ({
  browser,
}) => {
  const context = await browser.newContext({ forcedColors: 'active' });
  const page = await context.newPage();
  await openStory(page, 'navigation-navbar--default', 'dark');
  const stroke = await page
    .locator('.fd-nav-item[aria-current="page"] .fd-nav-item__solid .fd-icon__cut')
    .first()
    .evaluate((el) => getComputedStyle(el).stroke);
  // `Canvas` in forced colors: the system background, i.e. what the icon is cut out of.
  const canvas = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'Canvas';
    document.body.appendChild(probe);
    return getComputedStyle(probe).backgroundColor;
  });
  expect(stroke).toBe(canvas);
  await context.close();
});
