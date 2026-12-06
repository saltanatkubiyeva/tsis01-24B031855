---
id: 3
date: 2026-11-28
tool: Claude (claude.ai web app), conversation "Personal website build plan"
model: Claude Opus 5.5
stage: testing
---
## Prompt summary
Asked for an automated test file `tests/build.test.mjs` using only `node:test` / `node:assert` (language metadata, structure parity, key parity and failing build, no inline code or external URLs, privacy patterns, Kazakh glyphs in the font, external link attributes) and a manual test checklist of at most 12 items.

## Exact prompt
````text
Your first version builds with my real kk.json and ru.json (I kept your structure; I only moved the desktop navigation into the header row, made the header sticky and set the theme label to a fixed "Dark theme").
Next step: testing. Write tests/build.test.mjs using only node:test and node:assert (no dependencies). It should run scripts/build.mjs once and then check dist/:
- every language page has the right <html lang>, a translated <title> and meta description, and hreflang links for kk/ru/en + x-default
- the three pages have the same section ids (home, education, courses, projects, interests, plans, contact) and the same number of nav links, projects and courses
- the content files have identical key structure, and the build exits with code 1 when a key is missing (test this with a temporary copy, not by editing my files)
- no external URLs in src/assets (CSS/JS/fonts), no inline scripts, styles or on* handlers in any HTML file
- no grade/GPA/student-ID patterns anywhere in the content (privacy requirement), e.g. "GPA", "24B0", "A-", numbers like 3.67
- every Kazakh-specific letter used in kk.json exists in the Inter font file (parse the WOFF cmap if it is simple; otherwise skip with a clear message)
- all external links are https and have rel="noopener noreferrer"
Also give me a short manual test checklist (max 12 items) for things a script cannot check: keyboard, screen reader, mobile layout at 320 px, dark theme contrast, mail client hand-off, deployed HTTPS.
Code in one code block, then the checklist as a table.
````

## Complete response
_Complete response copied with the "Copy" button of the message in claude.ai (Markdown, unchanged). Tool activity shown in the chat as collapsible steps ("Searched the web", "Created 8 files", "Ran 4 commands") is not part of the copied text; headings inside the response were demoted to level 4 so they do not clash with this file's sections._

I'll write the test file, run it against my copy of the project (with stand-in translations), and also check the WOFF parser on a real font file.

Inter and Lora are installed here, so I can make real WOFF files with fontTools: one complete, and one Latin-only subset as the failure case.

That was blocked, probably because it overwrote content files in the project copy. I'll do it in a separate scratch folder and leave the project files alone.

Now the test file:

Fixing one bug before running: `\b` doesn't work next to Cyrillic letters in JS regex, so the "балл" pattern would never match.

Now running it on a scratch copy with stand-in translations and the real fonts:

In Node 22, `node --test tests/` treats the folder as a file, so the right command is `node --test` (it finds `*.test.mjs` by itself):

All 14 pass. Now I'll check that each test actually fails when it should, by breaking things in throwaway copies:

Every broken copy fails the right test. One last check for the "skip with a clear message" path, using a fake WOFF2 header:

I wrote the test file and ran it on a copy of the project with real Inter and Lora WOFF files and stand-in kk/ru titles. All 14 tests pass.

I also broke the project on purpose in throwaway copies, and each break failed the right test:
- a Latin-only Inter font
- "GPA 3.67, ID 24B031234" added to en.json
- "Средний балл A-" added to ru.json
- a Google Fonts `@import` in the CSS
- a `fetch("https://…")` call in the JS
- `rel` removed from external links
- ru using the English title

A WOFF2 font file is skipped with a message that names the reason.

**How to run it:** use `node --test` from the project root. With no argument it finds `tests/*.test.mjs` itself. In Node 22, `node --test tests/` fails because it treats the folder as a file. Use Node 20.12 or newer.

**Notes on the checks:**
- **Untranslated text:** the test also fails if a page's title or description is identical to another language's.
- **Fonts:** it checks all three fonts, not just Inter, because headings in Lora also show Kazakh text.
- **Missing-key test:** it builds in a temporary folder, removes `ui.skip` from that copy of ru.json, and checks three things: exit code 1, an error that names the key, and no pages written. Your files aren't touched.
- **Privacy patterns:** they're deliberately broad. A false positive is possible later (for example, a version number like "2.5" would trip the GPA-like-number pattern). If that happens, adjust that pattern in the list rather than deleting it.
- **Your header changes:** the structure test only needs the menu to keep `id="site-nav"`, and your other changes don't affect it. If you renamed that id, change it in `structure()`.

```js
// Build tests. Run with: node --test   (from the project root)
// Uses only Node built-ins (node:test, node:assert, fs, path, zlib, child_process).

import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const LANGS = ['kk', 'ru', 'en'];
const SECTION_IDS = ['home', 'education', 'courses', 'projects', 'interests', 'plans', 'contact'];
const KAZAKH_LETTERS = [...'ӘәҒғҚқҢңӨөҰұҮүҺһІі'];

/* ---------- helpers ---------- */

const read = (file) => readFileSync(file, 'utf8');
const content = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(read(path.join(SRC, 'content', `${l}.json`)))]));
const page = (lang) => read(path.join(DIST, lang, 'index.html'));

function runBuild(cwdRoot) {
  return spawnSync(process.execPath, [path.join(cwdRoot, 'scripts', 'build.mjs')], { cwd: cwdRoot, encoding: 'utf8' });
}

function decode(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

// All start tags as { name, attrs } — good enough for HTML we generate ourselves.
function tags(html, name = '[a-z][a-z0-9-]*') {
  const re = new RegExp(`<(${name})(\\s[^>]*)?>`, 'gi');
  return [...html.matchAll(re)].map((m) => {
    const attrs = {};
    for (const a of (m[2] ?? '').matchAll(/([^\s=/]+)(?:\s*=\s*"([^"]*)")?/g)) attrs[a[1].toLowerCase()] = a[2] === undefined ? '' : decode(a[2]);
    return { name: m[1].toLowerCase(), attrs };
  });
}

function between(html, startRe, endTag) {
  const start = html.search(startRe);
  if (start === -1) return '';
  const end = html.indexOf(endTag, start);
  return html.slice(start, end === -1 ? undefined : end + endTag.length);
}

function shapeOf(value, prefix = '', out = new Map()) {
  if (Array.isArray(value)) {
    out.set(prefix, `array(${value.length})`);
    value.forEach((v, i) => shapeOf(v, `${prefix}[${i}]`, out));
  } else if (value !== null && typeof value === 'object') {
    if (prefix) out.set(prefix, 'object');
    for (const [k, v] of Object.entries(value)) shapeOf(v, prefix ? `${prefix}.${k}` : k, out);
  } else {
    out.set(prefix, typeof value);
  }
  return out;
}

function strings(value, prefix = '', out = []) {
  if (typeof value === 'string') out.push([prefix, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${prefix}[${i}]`, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) strings(v, prefix ? `${prefix}.${k}` : k, out);
  return out;
}

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => path.join(e.parentPath ?? e.path, e.name));
}

function textAssets(dir) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.(css|js|mjs|svg|json)$/.test(e.name))
    .map((e) => path.join(e.parentPath ?? e.path, e.name));
}

/* ---------- WOFF / OpenType cmap reader ---------- */

// Returns the sfnt tables of a .woff (zlib) or raw .ttf/.otf file,
// or throws an Error with `skip` set for formats we do not parse (WOFF2).
function readFontTables(buf) {
  const sig = buf.toString('latin1', 0, 4);
  const tables = {};
  if (sig === 'wOF2') {
    const err = new Error('WOFF2 uses Brotli and transformed tables; this simple parser only reads WOFF 1.0, TTF and OTF.');
    err.skip = true;
    throw err;
  }
  if (sig === 'wOFF') {
    const numTables = buf.readUInt16BE(12);
    for (let i = 0; i < numTables; i++) {
      const p = 44 + i * 20;
      const tag = buf.toString('latin1', p, p + 4);
      const offset = buf.readUInt32BE(p + 4);
      const compLength = buf.readUInt32BE(p + 8);
      const origLength = buf.readUInt32BE(p + 12);
      const raw = buf.subarray(offset, offset + compLength);
      tables[tag] = compLength < origLength ? inflateSync(raw) : raw;
    }
    return tables;
  }
  if (buf.readUInt32BE(0) === 0x00010000 || sig === 'OTTO' || sig === 'true') {
    const numTables = buf.readUInt16BE(4);
    for (let i = 0; i < numTables; i++) {
      const p = 12 + i * 16;
      const tag = buf.toString('latin1', p, p + 4);
      tables[tag] = buf.subarray(buf.readUInt32BE(p + 8), buf.readUInt32BE(p + 8) + buf.readUInt32BE(p + 12));
    }
    return tables;
  }
  const err = new Error(`Unknown font format (signature "${sig}").`);
  err.skip = true;
  throw err;
}

// Builds a function codePoint -> boolean from the best Unicode cmap subtable (format 12 or 4).
function cmapLookup(cmap) {
  const count = cmap.readUInt16BE(2);
  const records = [];
  for (let i = 0; i < count; i++) {
    const p = 4 + i * 8;
    const platform = cmap.readUInt16BE(p);
    const encoding = cmap.readUInt16BE(p + 2);
    const offset = cmap.readUInt32BE(p + 4);
    records.push({ platform, encoding, offset, format: cmap.readUInt16BE(offset) });
  }
  const unicode = (r) => r.platform === 0 || (r.platform === 3 && (r.encoding === 1 || r.encoding === 10));
  const best = records.find((r) => unicode(r) && r.format === 12) ?? records.find((r) => unicode(r) && r.format === 4);
  if (!best) {
    const err = new Error(`No Unicode cmap subtable of format 4 or 12 (found formats: ${records.map((r) => r.format).join(', ')}).`);
    err.skip = true;
    throw err;
  }
  const o = best.offset;

  if (best.format === 12) {
    const groups = [];
    const n = cmap.readUInt32BE(o + 12);
    for (let i = 0; i < n; i++) {
      const p = o + 16 + i * 12;
      groups.push([cmap.readUInt32BE(p), cmap.readUInt32BE(p + 4), cmap.readUInt32BE(p + 8)]);
    }
    return (cp) => groups.some(([s, e, g]) => cp >= s && cp <= e && g + (cp - s) !== 0);
  }

  // format 4
  const segX2 = cmap.readUInt16BE(o + 6);
  const ends = o + 14;
  const starts = ends + segX2 + 2;
  const deltas = starts + segX2;
  const ranges = deltas + segX2;
  return (cp) => {
    if (cp > 0xffff) return false;
    for (let i = 0; i < segX2 / 2; i++) {
      const end = cmap.readUInt16BE(ends + i * 2);
      if (cp > end) continue;
      const start = cmap.readUInt16BE(starts + i * 2);
      if (cp < start) return false;
      const delta = cmap.readInt16BE(deltas + i * 2);
      const rangeOffset = cmap.readUInt16BE(ranges + i * 2);
      if (rangeOffset === 0) return ((cp + delta) & 0xffff) !== 0;
      const glyph = cmap.readUInt16BE(ranges + i * 2 + rangeOffset + (cp - start) * 2);
      return glyph !== 0 && ((glyph + delta) & 0xffff) !== 0;
    }
    return false;
  };
}

/* ---------- build once ---------- */

let build;
before(() => {
  build = runBuild(ROOT);
});

test('build succeeds and writes all pages', () => {
  assert.equal(build.status, 0, `build failed:\n${build.stderr}`);
  for (const file of ['index.html', '404.html', '.htaccess', ...LANGS.map((l) => `${l}/index.html`)]) {
    assert.ok(existsSync(path.join(DIST, file)), `dist/${file} is missing`);
  }
});

/* ---------- 1. language metadata ---------- */

for (const lang of LANGS) {
  test(`${lang}: lang attribute, title, description, hreflang`, () => {
    const html = page(lang);
    const [htmlTag] = tags(html, 'html');
    assert.equal(htmlTag.attrs.lang, lang, '<html lang> is wrong');

    const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
    assert.equal(title, content[lang].meta.title, '<title> does not match meta.title');
    for (const other of LANGS.filter((l) => l !== lang)) {
      assert.notEqual(title, content[other].meta.title, `<title> is the same as in ${other} (not translated?)`);
    }

    const description = tags(html, 'meta').find((t) => t.attrs.name === 'description')?.attrs.content;
    assert.equal(description, content[lang].meta.description, 'meta description does not match');
    for (const other of LANGS.filter((l) => l !== lang)) {
      assert.notEqual(description, content[other].meta.description, `description is the same as in ${other}`);
    }

    const alternates = tags(html, 'link').filter((t) => t.attrs.rel === 'alternate' && t.attrs.hreflang);
    for (const code of [...LANGS, 'x-default']) {
      const found = alternates.filter((t) => t.attrs.hreflang === code);
      assert.equal(found.length, 1, `expected exactly one hreflang="${code}"`);
      const expectedPath = code === 'x-default' ? '/' : `/${code}/`;
      assert.ok(found[0].attrs.href.startsWith('https://'), `hreflang="${code}" must be an absolute https URL`);
      assert.ok(found[0].attrs.href.endsWith(expectedPath), `hreflang="${code}" should end with ${expectedPath}`);
    }
  });
}

/* ---------- 2. same structure on every page ---------- */

function structure(lang) {
  const html = page(lang);
  const sectionIds = tags(html, 'section').map((t) => t.attrs.id);
  const nav = between(html, /<nav[^>]*id="site-nav"/, '</nav>');
  const projects = between(html, /<section[^>]*id="projects"/, '</section>');
  const courses = between(html, /<section[^>]*id="courses"/, '</section>');
  return {
    sectionIds,
    navLinks: tags(nav, 'a').filter((t) => t.attrs.href?.startsWith('#')).length,
    projects: tags(projects, 'li').filter((t) => /\bentry\b/.test(t.attrs.class ?? '')).length,
    courses: (courses.match(/<dt[\s>]/g) ?? []).length,
  };
}

test('all language pages have the same sections and counts', () => {
  const ref = structure('en');
  assert.deepEqual(ref.sectionIds, SECTION_IDS, 'en: section ids or their order are wrong');
  assert.equal(ref.navLinks, SECTION_IDS.length - 1, 'en: one nav link per section except home expected');
  assert.equal(ref.projects, content.en.projects.items.length, 'en: project count differs from content');
  assert.equal(
    ref.courses,
    content.en.courses.groups.reduce((n, g) => n + g.items.length, 0),
    'en: course count differs from content',
  );
  for (const lang of LANGS.filter((l) => l !== 'en')) {
    assert.deepEqual(structure(lang), ref, `${lang} differs from en`);
  }
});

/* ---------- 3. content key structure ---------- */

test('content files have identical key structure', () => {
  const ref = shapeOf(content.en);
  for (const lang of LANGS.filter((l) => l !== 'en')) {
    const shape = shapeOf(content[lang]);
    const missing = [...ref.keys()].filter((k) => !shape.has(k));
    const extra = [...shape.keys()].filter((k) => !ref.has(k));
    const different = [...ref.keys()].filter((k) => shape.has(k) && shape.get(k) !== ref.get(k));
    assert.deepEqual({ missing, extra, different }, { missing: [], extra: [], different: [] }, `${lang}.json differs from en.json`);
  }
});

test('build exits with code 1 when a key is missing (temporary copy)', (t) => {
  const tmp = mkdtempSync(path.join(tmpdir(), 'site-build-test-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  cpSync(path.join(ROOT, 'scripts'), path.join(tmp, 'scripts'), { recursive: true });

  const file = path.join(tmp, 'src', 'content', 'ru.json');
  const ru = JSON.parse(read(file));
  delete ru.ui.skip;
  writeFileSync(file, JSON.stringify(ru, null, 2));

  const result = runBuild(tmp);
  assert.equal(result.status, 1, 'build should fail');
  assert.match(result.stderr, /ru\.json: missing "ui\.skip"/, 'error message should name the missing key');
  assert.ok(!existsSync(path.join(tmp, 'dist', 'ru', 'index.html')), 'no pages should be written on failure');
});

/* ---------- 4. no external requests, no inline code ---------- */

test('assets contain no external URLs', () => {
  const external = /(?:https?:)?\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/:"')\s]|$)/i;
  for (const file of textAssets(path.join(SRC, 'assets'))) {
    const lines = read(file).split('\n');
    lines.forEach((line, i) => {
      const code = line.replace(/^\s*(\/\/|\*|\/\*).*$/, ''); // ignore comment-only lines
      assert.ok(!external.test(code), `${path.relative(ROOT, file)}:${i + 1} has an external URL: ${line.trim()}`);
      assert.ok(!/@import/.test(code), `${path.relative(ROOT, file)}:${i + 1} uses @import`);
    });
  }
});

test('HTML has no inline scripts, styles or event handlers, and loads nothing external', () => {
  const files = htmlFiles(DIST);
  assert.ok(files.length >= 5, 'expected at least 5 HTML files');
  for (const file of files) {
    const name = path.relative(DIST, file);
    const html = read(file);
    for (const t of tags(html)) {
      if (t.name === 'script') assert.ok(t.attrs.src, `${name}: inline <script>`);
      assert.notEqual(t.name, 'style', `${name}: <style> element`);
      assert.ok(!('style' in t.attrs), `${name}: style attribute on <${t.name}>`);
      const handler = Object.keys(t.attrs).find((a) => /^on[a-z]+$/.test(a));
      assert.ok(!handler, `${name}: ${handler} handler on <${t.name}>`);
      // Resources (not links to other sites) must be same-origin.
      const resource = t.attrs.src ?? (t.name === 'link' && t.attrs.rel !== 'alternate' && t.attrs.rel !== 'canonical' ? t.attrs.href : undefined);
      if (resource) assert.ok(resource.startsWith('/'), `${name}: external resource ${resource}`);
    }
  }
});

/* ---------- 5. privacy: no grades or student IDs ---------- */

test('content contains no grades, GPA or student IDs', () => {
  const patterns = [
    [/\b(?:C?GPA)\b/i, 'GPA'],
    [/\bgrades?\b/i, 'the word "grade"'],
    [/средн\S*\s+балл|орташа\s+балл|(?:^|[\s(])балл/i, 'average score / points (ru/kk)'],
    [/\b\d{2}[BВ]\d{3,}\b/i, 'student ID like 24B031234'],
    [/\b[0-4][.,]\d{1,2}\b/, 'GPA-like number such as 3.67'],
    [/(?:^|[\s(,;:])[A-F][+-](?=$|[\s),.;:])/, 'letter grade such as A- or B+'],
    [/\b\d{2,3}\s?%/, 'percentage score'],
  ];
  for (const lang of LANGS) {
    for (const [key, value] of strings(content[lang])) {
      for (const [re, label] of patterns) {
        assert.ok(!re.test(value), `${lang}.json "${key}" looks like it contains a ${label}: "${value}"`);
      }
    }
  }
});

/* ---------- 6. Kazakh letters exist in the fonts ---------- */

const usedKazakh = [...new Set(strings(content.kk).flatMap(([, v]) => [...v]))].filter((c) => KAZAKH_LETTERS.includes(c));

for (const font of ['inter-400.woff', 'inter-500.woff', 'lora.woff']) {
  test(`${font} contains every Kazakh letter used in kk.json`, (t) => {
    const file = path.join(SRC, 'assets', 'fonts', font);
    if (!existsSync(file)) return t.skip(`src/assets/fonts/${font} not found`);
    if (usedKazakh.length === 0) return t.skip('kk.json contains no Kazakh-specific letters yet');

    let has;
    try {
      const tables = readFontTables(readFileSync(file));
      if (!tables.cmap) return t.skip(`${font} has no cmap table`);
      has = cmapLookup(tables.cmap);
    } catch (err) {
      if (err.skip) return t.skip(`${font}: ${err.message}`);
      throw err;
    }

    const missing = usedKazakh.filter((c) => !has(c.codePointAt(0)));
    assert.deepEqual(
      missing.map((c) => `${c} U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`),
      [],
      `${font} is missing glyphs (subset it with cyrillic-ext)`,
    );
  });
}

/* ---------- 7. external links ---------- */

test('external links are https and have rel="noopener noreferrer"', () => {
  for (const file of htmlFiles(DIST)) {
    const name = path.relative(DIST, file);
    for (const a of tags(read(file), 'a')) {
      const href = a.attrs.href ?? '';
      if (href.startsWith('/') || href.startsWith('#')) continue;
      assert.ok(href.startsWith('https://'), `${name}: link is not https: ${href}`);
      const rel = (a.attrs.rel ?? '').split(/\s+/);
      assert.ok(rel.includes('noopener') && rel.includes('noreferrer'), `${name}: ${href} needs rel="noopener noreferrer"`);
    }
  }
});
```

#### Manual test checklist

| # | Area | How to test | Pass when |
|---|---|---|---|
| 1 | Keyboard | Tab through /kk/ from the address bar with no mouse | Skip link appears first and jumps to main; every control has a visible focus ring; order matches what you see |
| 2 | Keyboard: menu | At 375 px, open the menu with Enter, Tab through it, press Escape | Menu opens and closes, focus goes back to the menu button, no focus lands on hidden links |
| 3 | Screen reader | NVDA (Windows) or VoiceOver (macOS/iOS): headings list and landmarks on /ru/ | One h1, h2 per section, landmarks for header, both navs, main and footer; current language and section announced as "current" |
| 4 | Screen reader: switcher | Move to the language links | "Қазақша / Русский / English" read with correct pronunciation, not as English letters |
| 5 | Form errors | Submit the empty form with a screen reader on | Summary is announced, focus moves to the name field, and its error is read with the label |
| 6 | Mobile 320 px | DevTools at 320 × 640 on /kk/ (longest words), then a real phone | No horizontal scroll; header, buttons, project titles and course names wrap cleanly |
| 7 | Zoom / text size | Browser zoom 200%; then 400% at 1280 px wide | Nothing cut off or overlapping; layout switches to one column |
| 8 | Dark theme | System dark mode on with no saved choice, then toggle, reload, and change the system setting | Follows the system until you click; choice survives reload; no white flash on load |
| 9 | Dark theme contrast | DevTools color picker or WebAIM checker on muted text, errors, links and focus ring in dark mode | Text ≥ 4.5:1, borders and focus ring ≥ 3:1 |
| 10 | Mail hand-off | Send a Kazakh message from Windows (Outlook/Mail), Android (Gmail) and iOS (Mail); also try a device with no mail app | Subject, body and Kazakh letters arrive intact; with no mail app, the LinkedIn hint is shown |
| 11 | Without JS | Disable JavaScript in DevTools and reload the deployed site (after the first `__test` visit) | All content readable; nav visible; theme follows system; no broken controls shown |
| 12 | Deployed HTTPS and headers | Open `http://` (expect a 301 to `https://`), `/ru/nope` (expect the 404 page), and check response headers in DevTools → Network | CSP, HSTS, nosniff, Referrer-Policy present; no CSP errors in console; Lighthouse ≥ 90 on all three pages |

## Output used
- The list of automated checks and the WOFF `cmap` parsing approach for checking Kazakh glyphs.
- The manual checklist (keyboard, menu, screen reader, 320 px, contrast in both themes, mail hand-off, deployed HTTPS) — used for the manual checks and the user-test protocol.

## Problems found
- The assistant found and fixed its own regex problem (`\b` does not work next to Cyrillic letters, so the pattern for «балл» never matched).
- The generated test file was written against the assistant's own copy of the project (stand-in translations), and the code could not be copied reliably from the page.

## Changes made
- `tests/build.test.mjs` written for this repository from the same list (31 checks at that time), plus `tests/contrast.test.mjs` (WCAG contrast of the CSS tokens) and `tests/e2e/site_e2e.py` (Playwright checks tagged with AC IDs).
- Later extended with the course checker markers (now 34 unit checks, 33 browser checks).

## Verification sources
- `node --test "tests/*.test.mjs"` and `python3 tests/e2e/site_e2e.py` — logs in `docs/evidence/automated-unit-tests.txt`, `automated-browser-tests.txt`.
- Deliberately broken copies (missing translation key) fail the build as expected.
