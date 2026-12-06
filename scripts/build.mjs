#!/usr/bin/env node
// Zero-dependency build: site/ (sources) -> src/ (files uploaded to htdocs). Run with `node scripts/build.mjs` (Node 20+).

import { readFile, writeFile, mkdir, rm, readdir, copyFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, renderNotFound } from '../site/template.mjs';

/* ---------- configuration: check before deploying ---------- */

const CONTACT_EMAIL = 'swzzq8@gmail.com';
const SITE_URL = 'https://saltanatkubiyeva.freedev.app'; // no trailing slash
const GITHUB_URL = 'https://github.com/saltanatkubiyeva';
const LINKEDIN_URL = 'https://www.linkedin.com/in/saltanat-kubiyeva-a4b6853a9/';
const SOURCE_URL = 'https://github.com/saltanatkubiyeva/tsis01-24B031855';

const LANGS = ['kk', 'ru', 'en']; // order = order in switchers; first = language of / and /404.html
const REFERENCE_LANG = 'en'; // other files are compared against this one
const FONTS = ['inter-400.woff', 'inter-500.woff'];

/* ---------- paths ---------- */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'site');
const DIST = path.join(ROOT, 'src');

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#1a0d12"/><circle cx="8" cy="7" r="14" fill="#96264a" opacity="0.55"/><text x="16" y="22.5" text-anchor="middle" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="19" font-weight="700" fill="#f2a7b8">S</text></svg>
`;

/* ---------- helpers ---------- */

const errors = [];

const warnings = [];

function fail(message) {
  errors.push(message);
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) await copyDir(src, dest);
    else if (entry.isFile()) await copyFile(src, dest);
  }
}

async function listFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listFiles(full)));
    else if (entry.isFile()) out.push(full);
  }

  return out;
}

function shortHash(buffer) {
  return createHash('sha256').update(buffer).digest('hex').slice(0, 10);
}

// Flattens a content object into "path -> type" (arrays also record length),
// e.g. "courses.groups[0].items[2].t" -> "string".
function shapeOf(value, prefix = '', out = new Map()) {
  if (Array.isArray(value)) {
    out.set(prefix, `array(${value.length})`);
    value.forEach((v, i) => shapeOf(v, `${prefix}[${i}]`, out));
  } else if (value !== null && typeof value === 'object') {
    if (prefix) out.set(prefix, 'object');
    for (const [key, v] of Object.entries(value)) shapeOf(v, prefix ? `${prefix}.${key}` : key, out);
  } else {
    out.set(prefix, value === null ? 'null' : typeof value);
  }
  return out;
}

function checkEmptyStrings(code, value, prefix = '') {
  if (typeof value === 'string') {
    if (value.trim() === '') fail(`${code}.json: empty string at "${prefix}"`);
  } else if (Array.isArray(value)) {
    if (value.length === 0) fail(`${code}.json: empty array at "${prefix}"`);
    value.forEach((v, i) => checkEmptyStrings(code, v, `${prefix}[${i}]`));
  } else if (value !== null && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) checkEmptyStrings(code, v, prefix ? `${prefix}.${key}` : key);
  } else {
    fail(`${code}.json: "${prefix}" must be a string, found ${value === null ? 'null' : typeof value}`);
  }
}

/* ---------- 1. load and validate content ---------- */

async function loadContent() {
  const content = {};
  for (const code of LANGS) {
    const file = path.join(SRC, 'content', `${code}.json`);
    let raw;
    try {
      raw = await readFile(file, 'utf8');
    } catch {
      fail(`Missing content file: site/content/${code}.json`);
      continue;
    }
    if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1); // tolerate a UTF-8 BOM
    try {
      content[code] = JSON.parse(raw);
    } catch (err) {
      fail(`site/content/${code}.json is not valid JSON: ${err.message}`);
    }
  }
  if (errors.length) return content;

  const reference = shapeOf(content[REFERENCE_LANG]);
  for (const code of LANGS) {
    checkEmptyStrings(code, content[code]);
    if (content[code].meta?.lang !== code) {
      fail(`${code}.json: meta.lang must be "${code}", found "${content[code].meta?.lang}"`);
    }
    if (code === REFERENCE_LANG) continue;

    const shape = shapeOf(content[code]);
    for (const [key, type] of reference) {
      if (!shape.has(key)) fail(`${code}.json: missing "${key}"`);
      else if (shape.get(key) !== type) fail(`${code}.json: "${key}" is ${shape.get(key)}, expected ${type} (as in ${REFERENCE_LANG}.json)`);
    }
    for (const key of shape.keys()) {
      if (!reference.has(key)) fail(`${code}.json: unexpected key "${key}" (not in ${REFERENCE_LANG}.json)`);
    }
  }
  return content;
}

/* ---------- 2. checks on generated HTML ---------- */

function checkHtml(name, html) {
  if (/\bundefined\b|\[object Object\]/.test(html)) fail(`${name}: contains "undefined" or "[object Object]"`);
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(html)) fail(`${name}: inline <script> found`);
  if (/<style[\s>]/i.test(html) || /\sstyle\s*=/i.test(html)) fail(`${name}: inline style found`);
  if (/\son[a-z]+\s*=/i.test(html)) fail(`${name}: inline event handler found`);
  if (/(src|href)="http:/i.test(html)) fail(`${name}: insecure http:// URL found`);
  if (html.includes(CONTACT_EMAIL) && !html.includes(`data-email="${CONTACT_EMAIL}"`)) {
    fail(`${name}: e-mail address appears outside the form's data attribute`);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) fail(`${name}: duplicate id(s): ${[...new Set(dupes)].join(', ')}`);
}

/* ---------- 3. build ---------- */

async function build() {
  const started = Date.now();

  const content = await loadContent();
  if (errors.length) return;

  if (CONTACT_EMAIL.endsWith('@example.com')) warnings.push('CONTACT_EMAIL is still an example address.');
  if (SITE_URL.endsWith('/')) fail('SITE_URL must not end with "/".');
  for (const font of FONTS) {
    if (!(await exists(path.join(SRC, 'assets', 'fonts', font)))) warnings.push(`Font missing: site/assets/fonts/${font}`);
  }
  if (!(await exists(path.join(SRC, '.htaccess')))) fail('Missing site/.htaccess');
  if (errors.length) return;

  // Version every asset by content hash: /assets/css/style.css?v=1a2b3c4d5e
  // (hashes come from site/, so nothing is written before all checks pass).
  const versions = { '/favicon.svg': shortHash(Buffer.from(FAVICON)) };
  const assetsDir = path.join(SRC, 'assets');
  for (const file of await listFiles(assetsDir)) {
    const urlPath = '/assets/' + path.relative(assetsDir, file).split(path.sep).join('/');
    versions[urlPath] = shortHash(await readFile(file));
  }

  const site = {
    url: SITE_URL,
    email: CONTACT_EMAIL,
    github: GITHUB_URL,
    linkedin: LINKEDIN_URL,
    source: SOURCE_URL,
    year: new Date().getFullYear(),
    versions,
  };

  const langs = LANGS.map((code) => ({ ...content[code], site }));

  const pages = [
    // The root shows the full English page (canonical /en/); a saved choice redirects.
    ['index.html', renderPage(langs.find((l) => l.meta.lang === 'en'), langs, { root: true })],
    ['404.html', renderNotFound(langs[0], langs)],
    ...langs.map((t) => [`${t.meta.lang}/index.html`, renderPage(t, langs)]),
  ];

  // Check every page first; on any error the previous src/ stays untouched.
  for (const [name, html] of pages) checkHtml(name, html);
  if (errors.length) return;

  await rm(DIST, { recursive: true, force: true });
  await copyDir(assetsDir, path.join(DIST, 'assets'));
  await copyFile(path.join(SRC, '.htaccess'), path.join(DIST, '.htaccess'));
  await writeFile(path.join(DIST, 'favicon.svg'), FAVICON);
  for (const [name, html] of pages) {
    const dest = path.join(DIST, name);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, html, 'utf8');
  }

  console.log(`Built ${pages.length} pages into src/ in ${Date.now() - started} ms:`);
  for (const [name] of pages) console.log(` src/${name}`);
}

try {
  await build();
} catch (err) {
  fail(err.message);
}

for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  console.error(`\nBuild failed with ${errors.length} error(s):`);
  for (const e of errors) console.error(` - ${e}`);
  process.exit(1);
}
