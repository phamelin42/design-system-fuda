import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detect } from './check-line-height.mjs';

const APP_BAR = 'projects/fuda/src/lib/app-bar/app-bar.scss';

test('détecte un interligne en unité fixe', () => {
  for (const line of [
    'line-height: 18px',
    'line-height: 20PX',
    'font: 500 14px/20px x',
    'font: 12px / 1.5rem x',
    'line-height: calc(1em + 4px)',
  ]) {
    assert.notEqual(detect(line, 'a.scss').length, 0, line);
  }
});

test('laisse passer un rapport sans unité et l’exception de l’app-bar', () => {
  assert.deepEqual(detect('line-height: 1.625', 'a.scss'), []);
  assert.deepEqual(detect('font: 500 14px/1.4286 x', 'a.scss'), []);
  assert.deepEqual(detect('line-height: max(28px, calc(1.5em - 2px));', APP_BAR), []);
});

test('l’exception ne vaut que pour l’app-bar', () => {
  assert.notEqual(detect('line-height: max(28px, calc(1.5em - 2px));', 'b.scss').length, 0);
});
