// Checks WCAG 2.1 contrast ratios of the colour tokens in style.css for both themes.
// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../site/assets/css/style.css', import.meta.url), 'utf8');

function tokens(selector) {
  const start = css.indexOf(selector + ' {');
  assert.ok(start !== -1, `selector ${selector} not found`);
  const block = css.slice(start, css.indexOf('}', start));
  const out = {};
  for (const m of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) out[m[1]] = m[2];
  return out;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const dark = tokens(':root');
const light = { ...dark, ...tokens(':root[data-theme="light"]') };

// [foreground, background, minimum ratio]
const pairs = [
  ['text', 'bg', 4.5],
  ['muted', 'bg', 4.5],
  ['accent', 'bg', 4.5],
  ['error', 'bg', 4.5],
  ['on-accent', 'accent', 4.5],
  ['text', 'field-bg', 4.5],
  ['field-border', 'field-bg', 3], // non-text UI component (WCAG 1.4.11)
];

for (const [name, theme] of [['light', light], ['dark', dark]]) {
  for (const [fg, bg, min] of pairs) {
    test(`${name} theme: --${fg} on --${bg} has contrast ≥ ${min}:1`, () => {
      assert.ok(theme[fg] && theme[bg], `missing token --${fg} or --${bg}`);
      const r = ratio(theme[fg], theme[bg]);
      assert.ok(r >= min, `${theme[fg]} on ${theme[bg]} = ${r.toFixed(2)}:1`);
    });
  }
}
