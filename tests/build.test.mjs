// Automated checks of the build output. Uses only node:test / node:assert.
// Run: node --test tests/
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, cpSync, mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'src');
const LANGS = ['kk', 'ru', 'en'];
const SECTIONS = ['home', 'education', 'courses', 'projects', 'interests', 'plans', 'contact'];

const read = (file) => readFileSync(file, 'utf8');
const page = (lang) => read(path.join(DIST, lang, 'index.html'));
const content = (lang) => JSON.parse(read(path.join(ROOT, 'site', 'content', `${lang}.json`)));
const count = (html, re) => (html.match(re) || []).length;

function files(dir, ext) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith(ext))
    .map((e) => path.join(e.parentPath ?? e.path, e.name));
}

// Every string value in a content object.
function strings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

// "a.b[0].c" -> type, to compare the structure of the language files.
function shape(value, prefix = '', out = {}) {
  if (Array.isArray(value)) {
    out[prefix] = `array(${value.length})`;
    value.forEach((v, i) => shape(v, `${prefix}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) shape(v, prefix ? `${prefix}.${k}` : k, out);
  } else out[prefix] = typeof value;
  return out;
}

before(() => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs')], { stdio: 'pipe' });
});

/* 1. language metadata (AC-03, AC-05, NFR-09) */
for (const lang of LANGS) {
  test(`/${lang}/ declares lang="${lang}", UTF-8, translated title and description, hreflang links`, () => {
    const html = page(lang);
    const t = content(lang);
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    assert.match(html, /<meta charset="utf-8">/i);
    assert.ok(html.includes(`<title>${t.meta.title.replace(/&/g, '&amp;')}</title>`), 'title');
    assert.ok(html.includes('<meta name="description"'), 'description');
    for (const l of [...LANGS, 'x-default']) assert.match(html, new RegExp(`hreflang="${l}"`), `hreflang ${l}`);
  });
}

test('titles and descriptions are different in every language (AC-05)', () => {
  const titles = new Set(LANGS.map((l) => content(l).meta.title));
  const descriptions = new Set(LANGS.map((l) => content(l).meta.description));
  assert.equal(titles.size, 3);
  assert.equal(descriptions.size, 3);
});

/* 2. same structure in all languages (FR-02) */
test('all language pages have the same section ids and the same number of items', () => {
  const stats = LANGS.map((lang) => {
    const html = page(lang);
    for (const id of SECTIONS) assert.match(html, new RegExp(`id="${id}"`), `${lang}: #${id}`);
    return {
      nav: count(html, /<li><a href="#/g),
      entries: count(html, /class="entry"/g),
      terms: count(html, /class="term"/g),
    };
  });
  assert.deepEqual(stats[1], stats[0]);
  assert.deepEqual(stats[2], stats[0]);
});

/* 3. translations complete (NFR-07) */
test('content files have identical key structure', () => {
  const ref = shape(content('en'));
  for (const lang of ['kk', 'ru']) assert.deepEqual(Object.keys(shape(content(lang))).sort(), Object.keys(ref).sort(), lang);
});

test('build fails with exit code 1 when a translation key is missing', () => {
  const tmp = mkdtempSync(path.join(tmpdir(), 'site-'));
  try {
    for (const dir of ['site', 'scripts']) cpSync(path.join(ROOT, dir), path.join(tmp, dir), { recursive: true });
    const file = path.join(tmp, 'site', 'content', 'ru.json');
    const data = JSON.parse(read(file));
    delete data.contact.err_email;
    writeFileSync(file, JSON.stringify(data));
    const run = spawnSync(process.execPath, [path.join(tmp, 'scripts', 'build.mjs')], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /missing "contact\.err_email"/);
    assert.ok(!existsSync(path.join(tmp, 'src')), 'nothing is written when the build fails');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

/* 4. security: no inline code, no third-party resources (NFR-04, NFR-05) */
test('no inline scripts, style attributes or event handlers in generated HTML', () => {
  for (const file of files(DIST, '.html')) {
    const html = read(file);
    assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)[^>]*>/i, `${file}: inline script`);
    assert.doesNotMatch(html, /\sstyle\s*=|<style[\s>]/i, `${file}: inline style`);
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i, `${file}: event handler`);
  }
});

test('assets load nothing from other servers', () => {
  for (const file of [...files(path.join(ROOT, 'site', 'assets'), '.css'), ...files(path.join(ROOT, 'site', 'assets'), '.js')]) {
    assert.doesNotMatch(read(file), /https?:\/\/|@import|fetch\(/, path.relative(ROOT, file));
  }
});

/* 5. privacy (C5, NFR-04) */
test('no grades, GPA, student ID, phone number or e-mail address in the content', () => {
  for (const lang of LANGS) {
    // URLs are skipped: the repository name tsis01-<StudentID> is required by the course.
    const text = strings(content(lang)).filter((v) => !v.startsWith('https://')).join('\n');
    assert.doesNotMatch(text, /\bGPA\b|балл|\b\d\.\d{2}\b|\b[ABCDF][+-](?=\s|$|[,.;])/u, `${lang}: grade-like text`);
    assert.doesNotMatch(text, /\b\d{2}B\d{6}\b/, `${lang}: student ID`);
    assert.doesNotMatch(text, /\+?\d[\d\s()-]{8,}\d/, `${lang}: phone-like number`);
    assert.doesNotMatch(text, /[\w.-]+@[\w-]+\.[\w.]+(?<!example\.com)\b/, `${lang}: e-mail address in text`);
  }
});

/* 6. Kazakh letters exist in the fonts (R1) */
function woffCmap(buffer) {
  if (buffer.toString('ascii', 0, 4) !== 'wOFF') throw new Error('not a WOFF file');
  const numTables = buffer.readUInt16BE(12);
  for (let i = 0; i < numTables; i++) {
    const o = 44 + i * 20;
    if (buffer.toString('ascii', o, o + 4) !== 'cmap') continue;
    const offset = buffer.readUInt32BE(o + 4);
    const compLength = buffer.readUInt32BE(o + 8);
    const origLength = buffer.readUInt32BE(o + 12);
    const raw = buffer.subarray(offset, offset + compLength);
    return compLength < origLength ? inflateSync(raw) : raw;
  }
  throw new Error('no cmap table');
}

// Returns a function codePoint -> boolean, using cmap subtables of format 4 or 12.
function cmapLookup(cmap) {
  const n = cmap.readUInt16BE(2);
  const sets = [];
  for (let i = 0; i < n; i++) {
    const offset = cmap.readUInt32BE(4 + i * 8 + 4);
    const format = cmap.readUInt16BE(offset);
    if (format === 4) {
      const segX2 = cmap.readUInt16BE(offset + 6);
      const ends = offset + 14;
      const starts = ends + segX2 + 2;
      const ranges = [];
      for (let s = 0; s < segX2; s += 2) ranges.push([cmap.readUInt16BE(starts + s), cmap.readUInt16BE(ends + s)]);
      sets.push((cp) => ranges.some(([a, b]) => cp >= a && cp <= b && cp !== 0xffff));
    } else if (format === 12) {
      const groups = cmap.readUInt32BE(offset + 12);
      const ranges = [];
      for (let g = 0; g < groups; g++) {
        const p = offset + 16 + g * 12;
        ranges.push([cmap.readUInt32BE(p), cmap.readUInt32BE(p + 4)]);
      }
      sets.push((cp) => ranges.some(([a, b]) => cp >= a && cp <= b));
    }
  }
  if (!sets.length) throw new Error('no supported cmap subtable');
  return (cp) => sets.some((has) => has(cp));
}

const KAZAKH = [...'әғқңөұүһіӘҒҚҢӨҰҮҺІ'];
for (const font of ['inter-400.woff', 'inter-500.woff']) {
  test(`${font} contains every Kazakh-specific letter used in kk.json`, () => {
    const used = new Set(strings(content('kk')).join('').split('').filter((c) => KAZAKH.includes(c)));
    assert.ok(used.size > 0, 'kk.json uses Kazakh letters');
    const has = cmapLookup(woffCmap(readFileSync(path.join(ROOT, 'site', 'assets', 'fonts', font))));
    const missing = [...used].filter((c) => !has(c.codePointAt(0)));
    assert.deepEqual(missing, []);
  });
}

/* 7. external links (NFR-05) */
test('external links use https and rel="noopener noreferrer"', () => {
  for (const file of files(DIST, '.html')) {
    for (const [tag] of read(file).matchAll(/<a\s[^>]*>/g)) {
      const href = (tag.match(/href="([^"]*)"/) || [])[1] || '';
      if (href.startsWith('/') || href.startsWith('#')) continue;
      assert.ok(href.startsWith('https://'), `${file}: ${href}`);
      assert.match(tag, /rel="noopener noreferrer"/, `${file}: ${href}`);
    }
  }
});

/* 8. accessibility basics in markup (NFR-03) */
for (const lang of LANGS) {
  test(`/${lang}/ has one h1, a skip link, landmarks and labelled form fields`, () => {
    const html = page(lang);
    assert.equal(count(html, /<h1[\s>]/g), 1);
    assert.match(html, /class="skip-link" href="#main"/);
    for (const tag of ['header', 'nav', 'main', 'footer']) assert.match(html, new RegExp(`<${tag}[\\s>]`), tag);
    for (const id of ['cf-name', 'cf-email', 'cf-message']) {
      assert.match(html, new RegExp(`<label for="${id}">`), `label for ${id}`);
      assert.match(html, new RegExp(`id="${id}"[^>]*aria-describedby="${id}-error"`), `error link for ${id}`);
    }
  });
}

/* 9. markers required by the course's automated checker */
for (const file of ['index.html', 'kk/index.html', 'ru/index.html', 'en/index.html']) {
  test(`${file} has language buttons and all data-section blocks`, () => {
    const html = read(path.join(DIST, file));
    for (const l of LANGS) assert.match(html, new RegExp(`data-testid="lang-${l}"`), `lang-${l}`);
    assert.match(html, /data-testid="menu"/);
    for (const s of ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy']) {
      assert.match(html, new RegExp(`data-section="${s}"`), s);
    }
    assert.match(html, /<meta name="viewport"/);
    assert.doesNotMatch(html, /(src|href)="http:\/\//, 'insecure http:// asset or link');
  });
}
