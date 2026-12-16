import { expect, test, type Locator, type Page } from '@playwright/test';
import { openStory } from './stories';
import { ellipsisDrawn } from './ellipsis';
import { applyTextZoom } from './text-zoom';

// WCAG 1.4.4: at 200 % text on a 390 px phone, a control grows with its text instead of clipping it, and a
// tab label is never split inside a word. jsdom has no layout: Playwright.
test.use({ viewport: { width: 390, height: 844 } });

const LONG_LABEL = 'Generate+the+shopping+list+for+the+whole+week';

async function noHorizontalScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
}

/** Box of the text of an element (its content, not the border box). */
function textBox(el: Locator) {
  return el.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const text = range.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    return {
      text,
      box,
      overflowX: node.scrollWidth - node.clientWidth,
      overflowY: node.scrollHeight - node.clientHeight,
    };
  });
}

test('button: a long label wraps between words and the button grows, at 200 % text', async ({
  page,
}) => {
  await page.goto(
    `/iframe.html?id=actions-button--default&viewMode=story&args=label:${LONG_LABEL};icon:!true`,
  );
  await page.locator('.fd-button').first().waitFor();
  await applyTextZoom(page);

  const buttons = await page.locator('button.fd-button').all();
  expect(buttons.length).toBeGreaterThanOrEqual(15);
  for (const button of buttons) {
    const { text, box, overflowX } = await textBox(button);
    expect(overflowX).toBeLessThanOrEqual(0);
    expect(text.left).toBeGreaterThanOrEqual(box.left);
    expect(text.right).toBeLessThanOrEqual(box.right + 0.5);
    expect(text.top).toBeGreaterThanOrEqual(box.top);
    expect(text.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
    expect(box.height).toBeGreaterThanOrEqual(36);
  }
  await noHorizontalScroll(page);
});

test('icon button: grows around its icon, never below 44 px', async ({ page }) => {
  await openStory(page, 'actions-icon-button--default');
  await applyTextZoom(page);
  // A larger icon (the icon follows the text size in some apps) pushes the button out instead of overflowing it.
  await page.addStyleTag({
    content: '.fd-icon-button:not(.fd-icon-button--sm) .fd-icon { width: 64px; height: 64px }',
  });

  const buttons = await page.locator('button.fd-icon-button:not(.fd-icon-button--sm)').all();
  expect(buttons.length).toBeGreaterThan(0);
  for (const button of buttons) {
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(64);
    expect(box.height).toBeGreaterThanOrEqual(64);
    const { overflowX } = await textBox(button);
    expect(overflowX).toBeLessThanOrEqual(0);
  }
  await noHorizontalScroll(page);
});

const LABELS = [
  ['Accueil', 'Tâches', 'Repas', 'Maison', 'Mur'],
  ['Accueil', 'Tâches', 'Repas', 'Maison', 'Paramètres'],
];

for (const labels of LABELS) {
  test(`nav-bar: labels never split inside a word at 200 % text (${labels.at(-1)})`, async ({
    page,
  }) => {
    await openStory(page, 'navigation-navbar--default');
    await applyTextZoom(page);
    const bar = page.locator('fd-nav-bar').first();
    const items = bar.locator('.fd-nav-item__label');
    for (const [i, label] of labels.entries())
      await items.nth(i).evaluate((el, t) => (el.textContent = t), label);

    expect(await items.count()).toBe(5);
    for (const [i, label] of labels.entries()) {
      // Lines of the label, rebuilt from the position of each character: a break inside a word would
      // leave a space between the pieces once the lines are joined.
      const lines = await items.nth(i).evaluate((el) => {
        const node = el.firstChild as Text;
        const range = document.createRange();
        const rows: { top: number; text: string }[] = [];
        for (let c = 0; c < node.length; c++) {
          range.setStart(node, c);
          range.setEnd(node, c + 1);
          const top = Math.round(range.getBoundingClientRect().top);
          const row = rows.find((r) => Math.abs(r.top - top) < 4);
          if (row) row.text += node.data[c];
          else rows.push({ top, text: node.data[c] });
        }
        return rows.map((r) => r.text.trim());
      });
      expect(lines.join(' '), `label « ${label} »`).toBe(label);
      expect(lines.length).toBeLessThanOrEqual(2);
    }
    // The whole name stays in the page, whatever is drawn.
    await expect(bar.getByRole('link', { name: labels.at(-1)! })).toHaveCount(1);
    for (const item of await bar.locator('.fd-nav-item').all()) {
      expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    }
    await noHorizontalScroll(page);
  });
}

// A third line, or a word wider than its tab, ends with a drawn "…" (checked on the pixels, not on the CSS): the
// text is never cut silently.
test('nav-bar: an ellipsis is drawn after two lines and on a word wider than its tab', async ({
  page,
}) => {
  await openStory(page, 'navigation-navbar--default');
  await applyTextZoom(page);
  const labels = ['Accueil', 'Mur', 'Wall and announcements today', 'Maison', 'Paramètres'];
  const items = page.locator('fd-nav-bar').first().locator('.fd-nav-item__label');
  for (const [i, label] of labels.entries())
    await items.nth(i).evaluate((el, t) => (el.textContent = t), label);
  const drawn = await Promise.all(labels.map((_, i) => ellipsisDrawn(items.nth(i))));
  // « Accueil » and « Paramètres » are wider than a 78 px tab at 200 %, « Mur » fits (control: no false positive).
  expect(drawn).toEqual([true, false, true, true, true]);
});

// The page title is the only thing that says where the person is: at 200 % text it wraps between words
// (two lines at most) and the bar grows, instead of keeping a fixed height that clips it or an ellipsis that
// leaves « Week… ».
const TITLES = [
  { text: 'Planning de la semaine', long: false },
  { text: 'Appareils exposés', long: false },
  {
    text: 'Un titre de page vraiment très long qui dépasse largement deux lignes',
    long: true,
  },
];

for (const { text, long } of TITLES) {
  for (const actions of [false, true]) {
    test(`app-bar: title « ${text.slice(0, 22)} » at 200 % text, ${actions ? 'with' : 'without'} actions`, async ({
      page,
    }) => {
      await openStory(page, 'navigation-appbar--default');
      await page.locator('fd-app-bar').first().waitFor();
      await applyTextZoom(page);
      const bar = page.locator('fd-app-bar').first();
      if (!actions)
        await bar.locator('[slot=actions]').evaluateAll((els) => els.forEach((e) => e.remove()));
      // Storybook args refuse accents: the title is written into the heading itself.
      const h1 = bar.locator('h1');
      await h1.evaluate((el, t) => (el.textContent = t), text);

      const m = await h1.evaluate((el, long) => {
        const node = el.firstChild as Text;
        const range = document.createRange();
        const tops = new Set<number>();
        const rects: DOMRect[] = [];
        for (let c = 0; c < node.length; c++) {
          range.setStart(node, c);
          range.setEnd(node, c + 1);
          const rect = range.getBoundingClientRect();
          tops.add(Math.round(rect.top));
          rects.push(rect);
        }
        // Glyphs of the two visible lines: none sticks out of the heading, at the top or the bottom.
        const box = el.getBoundingClientRect();
        const visible = [...tops].sort((a, b) => a - b).slice(0, 2);
        const glyphClipped = rects.some(
          (r) =>
            visible.includes(Math.round(r.top)) &&
            (r.top < box.top - 0.5 || r.bottom > box.bottom + 0.5),
        );
        const title = el.parentElement!;
        return {
          lines: tops.size,
          // No glyph clipped, at the top or the bottom, by the title or the heading.
          // `scrollHeight` counts the lines hidden by the clamp: for a whole title it must equal `clientHeight`.
          clippedBox:
            glyphClipped ||
            (!long &&
              (el.scrollHeight > el.clientHeight || title.scrollHeight > title.clientHeight)),
          wide: el.scrollWidth > el.clientWidth,
          lineHeight: parseFloat(getComputedStyle(el).lineHeight),
          height: el.getBoundingClientRect().height,
        };
      }, long);
      expect(m.clippedBox).toBe(false);
      expect(m.height).toBeLessThanOrEqual(2 * m.lineHeight + 1);
      if (long) {
        // Beyond two lines the rest is cut with an ellipsis, never in the middle of the layout.
        expect(m.lines).toBeGreaterThan(2);
        expect(await ellipsisDrawn(h1)).toBe(true);
      } else {
        // Whole title visible: two lines at most, no word wider than the heading.
        expect(m.lines).toBeLessThanOrEqual(2);
        expect(m.wide).toBe(false);
        expect(await ellipsisDrawn(h1)).toBe(false);
      }
      for (const button of await bar.locator('button').all()) {
        const box = (await button.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(390);
      }
      await noHorizontalScroll(page);
    });
  }
}

// At 100 % the title bar must not change for a phone: the markup of an app puts a back button, a title and a
// household button (name capped at 7 rem) + avatar in the bar. The actions only fall under the title at larger text.
for (const width of [360, 390]) {
  for (const back of [true, false]) {
    for (const name of ['Maison', 'Chez nous', 'Résidence des Tilleuls']) {
      test(`app-bar at 100 %, ${width} px, ${back ? 'with' : 'without'} back, « ${name} »: one row, 65 px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 700 });
        await openStory(page, 'navigation-appbar--default');
        await page.addStyleTag({ content: '.sb-main-padded { padding: 0 !important }' });
        const m = await page.evaluate(
          ({ back, name }) => {
            const bar = document.querySelector('fd-app-bar')!;
            const start = bar.querySelector('.fd-app-bar__start')!;
            const title = bar.querySelector('.fd-app-bar__title')!;
            const actions = bar.querySelector('.fd-app-bar__actions')!;
            const icon = document.querySelector('.fd-icon-button')!;
            start.innerHTML = '';
            if (back) start.appendChild(icon.cloneNode(true));
            title.innerHTML = '<h1>Accueil</h1>';
            actions.innerHTML = `<div style="display:flex;align-items:center;gap:8px;min-inline-size:0"><button style="display:inline-flex;align-items:center;gap:4px;max-inline-size:7rem;margin:0;border:0;background:transparent;min-block-size:3rem;padding:0 8px;font:700 14px/20px var(--font-text)"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${name}</span><svg width="18" height="18"></svg></button><button style="display:inline-grid;place-items:center;min-inline-size:3rem;min-block-size:3rem;padding:0;border:0;background:transparent"><span style="width:32px;height:32px;border-radius:50%;background:#c33"></span></button></div>`;
            const a = actions.getBoundingClientRect();
            const t = title.getBoundingClientRect();
            return { height: bar.getBoundingClientRect().height, below: a.top >= t.bottom - 1 };
          },
          { back, name },
        );
        expect(m.below).toBe(false);
        expect(m.height).toBe(65);
      });
    }
  }
}

// The commands of 0.6.0: at 200 % text the label grows its control (never clipped, never a horizontal scroll),
// and every target stays at 48 px.
for (const [story, selector] of [
  ['forms-segmented--default', '.fd-segmented__label'],
  ['forms-stepper--default', '.fd-stepper'],
  ['identity-assignee--default', '.fd-assignee'],
  ['status-chip--default', '.fd-chip:not(.fd-chip--input)'],
  ['status-gauge--default', '.fd-gauge'],
] as const) {
  test(`${story}: nothing clipped or overflowing at 200 % text`, async ({ page }) => {
    await openStory(page, story);
    await applyTextZoom(page);

    const nodes = await page.locator(selector).all();
    expect(nodes.length).toBeGreaterThan(0);
    for (const node of nodes) {
      const { text, box, overflowX } = await textBox(node);
      expect(overflowX).toBeLessThanOrEqual(0);
      expect(text.right).toBeLessThanOrEqual(box.right + 0.5);
      expect(box.height).toBeGreaterThanOrEqual(story.startsWith('status-gauge') ? 8 : 28);
    }
    await noHorizontalScroll(page);
  });
}

test('menu: opened at 200 % text, items grow with their text and stay inside the viewport', async ({
  page,
}) => {
  await openStory(page, 'overlays-menu--default');
  await applyTextZoom(page);
  await page.getByRole('button', { name: 'More actions' }).click();

  const panel = page.getByRole('menu', { name: 'More actions' });
  await expect(panel).toBeVisible();
  const box = (await panel.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  for (const item of await page.getByRole('menuitem').all()) {
    const { text, box: itemBox, overflowX } = await textBox(item);
    expect(overflowX).toBeLessThanOrEqual(0);
    expect(text.right).toBeLessThanOrEqual(itemBox.right + 0.5);
    expect(itemBox.height).toBeGreaterThanOrEqual(47.9);
  }
  await noHorizontalScroll(page);
});

// WCAG 1.4.4: the initials of an avatar follow the text size, and the disc grows with them instead of cutting
// them (« AD » read as « AI »).
test('avatar: initials stay whole at 200 % text, the disc grows with them', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=identity-avatar--default&viewMode=story&args=emblem:initials;name:Ada+Dupont',
  );
  await page.locator('.fd-avatar').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const sizes = await page
    .locator('.fd-avatar')
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
  await applyTextZoom(page);

  const avatars = await page.locator('.fd-avatar').all();
  expect(avatars.length).toBeGreaterThanOrEqual(5);
  for (const [i, avatar] of avatars.entries()) {
    const { text, box, overflowX, overflowY } = await textBox(avatar);
    expect(overflowX).toBeLessThanOrEqual(0);
    expect(overflowY).toBeLessThanOrEqual(0);
    expect(text.width).toBeGreaterThan(0);
    expect(text.left).toBeGreaterThanOrEqual(box.left);
    expect(text.right).toBeLessThanOrEqual(box.right + 0.5);
    expect(text.top).toBeGreaterThanOrEqual(box.top);
    expect(text.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
    expect(box.width).toBeGreaterThanOrEqual(sizes[i]);
  }
});

// The count badge of a nav item stays round (never an oval) when the text grows.
test('nav-bar: the badge stays round at 200 % text', async ({ page }) => {
  await openStory(page, 'navigation-navbar--default');
  await applyTextZoom(page);
  const box = await page.locator('.fd-nav-item__badge').first().boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(box!.height - 1);
});
