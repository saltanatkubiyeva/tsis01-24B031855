---
id: 5
date: 2026-11-28
tool: Claude (claude.ai web app), conversation "Personal website build plan"
model: Claude Opus 5.5
stage: refactoring
---
## Prompt summary
Full visual redesign as a refactoring that must keep the HTML structure, build script, content files, i18n, form logic and tests working: two-column layout with a sticky left column, Inter only, dark burgundy default with a light theme, a cursor-following background glow (CSP-safe), hover states, tags. Reference site named as inspiration only, with an explicit instruction not to produce a clone.

## Exact prompt
````text
I applied both fixes, thanks. Now a bigger refactoring: I don't like the current editorial design (cream background, serif headings, stacked sections) — it looks too generic. I want a full visual redesign; the HTML structure, build script, content files, i18n, form logic and tests must keep working.
Design reference (inspiration only, not a copy): brittanychiang.com — I like the two-column layout, the Inter typeface everywhere, the subtle animations and the cursor spotlight gradient. It must not look like a clone (my course fails "identical/very similar" sites), so use my own colours and details.
New design:
- Desktop (≥1024 px): left column sticky (name, role line, one-sentence intro, section nav, GitHub/LinkedIn icons, language switch, theme toggle); right column scrolls with the sections. Mobile: one column, sections stacked, small sticky top bar with language + theme + menu.
- Nav items: a thin line + label; the active/hovered item's line grows and the label brightens (driven by the existing aria-current logic).
- Colours: dark burgundy/wine as default (background ~#1a0d12, text warm off-white, muted rose-grey, accent soft rose/burgundy); keep a light theme (warm cream + wine accent). All text pairs ≥ 4.5:1.
- Background: a large soft radial "spotlight" in burgundy that follows the cursor on desktop (CSS variables --x/--y updated from JS with requestAnimationFrame, CSP-safe), static gradient on touch devices and with prefers-reduced-motion.
- Entries (education, projects, courses): on hover the whole entry gets a faint tinted background and the title turns accent; small "pill" tags for the tech stack; link arrow nudges on hover.
- Fonts: Inter only (drop Lora).
Please give me: (1) the new style.css in full, (2) only the changed parts of template.mjs (left column + main layout markup) and main.js (spotlight) as diff snippets. Keep class names stable where possible so my tests keep passing.
````

## Complete response
_Complete response copied with the "Copy" button of the message in claude.ai (Markdown, unchanged). Tool activity shown in the chat as collapsible steps ("Searched the web", "Created 8 files", "Ran 4 commands") is not part of the copied text; headings inside the response were demoted to level 4 so they do not clash with this file's sections._

This is a bigger change, so I'll build it and check it in the browser before sending. First I'll check the new palette, including the worst case where text sits on the brightest part of the spotlight plus a hover tint.

Everything passes except one value: the light theme's field border is 2.82:1 on the spotlight, so I'll darken it to #866a74. Now the template changes:

The template builds. Now the spotlight script in main.js:

Now the stylesheet:

Fixing a class clash first: the home section used `.intro`, which rows already use for their intro paragraphs. I'll rename the home section to `.hero`.

All 14 tests still pass. Screenshots next: desktop dark, desktop light, mobile, and the open mobile menu.

The layout works. The spotlight and hover tint didn't show because headless Chrome reports no hover-capable pointer. I'll check that and emulate a mouse:

Chrome's media emulation doesn't support `hover`/`pointer`. I'll use Blink's pointer-type settings instead:

Hover and spotlight both work. Checking light theme and mobile:

Mobile has one problem: the GitHub/LinkedIn links run straight into the "about" paragraph with no gap. Fixing that:

Fixed. Now I'll generate exact diffs against the version I sent you earlier:

I've rebuilt the design and checked it in headless Chrome. The layout, both themes, and mobile at 390 px and 320 px (Kazakh page) all render correctly. For the cursor spotlight and hover tint, Chrome had to be set to act like a mouse, because headless mode has no pointer. All 14 tests from my earlier test file still pass on my copy. Your 31 unit tests and Playwright suite may need small updates, listed at the end.

**The clone risk.** Your four requested features are exactly Brittany Chiang's signature set: sticky left column, cursor spotlight, line-style nav, and hover-tinted entries with pills. A new colour scheme alone may still be judged "very similar". So I added details of my own:
- section numbers ("01 —— EDUCATION") in both the nav and the section headings, with a hairline that runs to the edge
- a small diamond marker before the role line and on the plan list
- a 2px accent bar on the left of an entry when you hover over it
- a second, fixed glow in the bottom-right corner
- the role line placed above the name
- the language and theme controls at the bottom of the left column

I'd also mention the site as inspiration in your design document and list these differences there.

**Things I decided — check these:**
- **Intro sentence:** there's no one-sentence intro in your content files. The left column shows the first sentence of `hero.lead`, and the rest opens the right column. Abbreviations with a full stop (like "т.б.") would split it in the wrong place. The clean fix is a new `hero.intro` key in all three languages.
- **Theme default:** dark wine is the base theme, but the page still follows the system setting, as your requirements say. To make it always dark unless the visitor chooses light, change the fallback in `theme-init.js` to `'dark'`.
- **GitHub/LinkedIn icons:** I used text links with a ↗ arrow instead of drawing the GitHub and LinkedIn logos. If you want the logos, both companies publish official versions for this kind of use.
- **Not needed any more:**
  - Delete `initHeaderOffset()` and its call. The mobile bar has a fixed height (`--bar-h`), and sections have no top border now, so the two-hairline bug can't come back.
  - Delete Lora: remove `lora.woff`, take it out of `FONTS` in `build.mjs`, and drop it from the font test.
- **Kept:** the theme-color fix still works, because it reads `--bg`. The CSP is unchanged: the spotlight only sets `--x`/`--y` from JS, which `style-src 'self'` allows.

#### (1) `src/assets/css/style.css`

```css
/* =========================================================
   Saltanat Kubiyeva — personal site
   Mobile-first. Desktop layout from 1024px: sticky left column,
   scrolling right column. Inter only.
   Contrast (WCAG 2.1 AA), checked on the plain background and on
   the brightest spotlight + hover tint:
   dark  — text ≥ 12.5:1, muted ≥ 6.5:1, accent ≥ 7.8:1, borders ≥ 3.6:1
   light — text ≥ 12.5:1, muted ≥ 5.1:1, accent ≥ 6.1:1, borders ≥ 3.8:1
   ========================================================= */

/* ---------- fonts (self-hosted) ---------- */

@font-face {
  font-family: "Inter";
  src: url("../fonts/inter-400.woff") format("woff");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "Inter";
  src: url("../fonts/inter-500.woff") format("woff");
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}

/* ---------- design tokens ---------- */

/* Dark wine is the base palette (used without JS when the system has no light preference). */
:root {
  --font: "Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;

  --bg: #1a0d12;
  --field-bg: #241219;
  --text: #f4e9eb;
  --muted: #bda5ad;
  --line: #3a222c;
  --field-border: #8c6d78;
  --accent: #f2a7bb;
  --on-accent: #1a0d12;
  --error: #ffa08a;
  --tint: rgba(242, 167, 187, 0.06);
  --pill-bg: rgba(242, 167, 187, 0.12);
  --glow: rgba(155, 44, 82, 0.2);
  --glow-static: rgba(155, 44, 82, 0.12);

  --bar-h: 3.5rem;
  --gutter: 1.25rem;
  --wrap: 76rem;
  --radius: 8px;
  --ease: cubic-bezier(0.22, 0.61, 0.36, 1);

  color-scheme: dark;
}

:root[data-theme="light"] {
  --bg: #f8f1ea;
  --field-bg: #fdf8f3;
  --text: #2b141b;
  --muted: #6b525b;
  --line: #e4d3cd;
  --field-border: #866a74;
  --accent: #8e2446;
  --on-accent: #f8f1ea;
  --error: #a51d1d;
  --tint: rgba(142, 36, 70, 0.05);
  --pill-bg: rgba(142, 36, 70, 0.09);
  --glow: rgba(180, 66, 106, 0.1);
  --glow-static: rgba(180, 66, 106, 0.07);
  color-scheme: light;
}

@media (prefers-color-scheme: light) {
  :root:not([data-theme]) {
    --bg: #f8f1ea;
    --field-bg: #fdf8f3;
    --text: #2b141b;
    --muted: #6b525b;
    --line: #e4d3cd;
    --field-border: #866a74;
    --accent: #8e2446;
    --on-accent: #f8f1ea;
    --error: #a51d1d;
    --tint: rgba(142, 36, 70, 0.05);
    --pill-bg: rgba(142, 36, 70, 0.09);
    --glow: rgba(180, 66, 106, 0.1);
    --glow-static: rgba(180, 66, 106, 0.07);
    color-scheme: light;
  }
}

/* ---------- base ---------- */

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--muted);
  font-family: var(--font);
  font-size: 1rem;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

h1,
h2,
h3 {
  margin: 0;
  color: var(--text);
  font-weight: 500;
  line-height: 1.25;
}

p,
ul,
ol,
dl,
dd {
  margin: 0;
}

/* Long Kazakh and Russian words must not overflow narrow screens. */
h1,
h2,
h3,
.brand,
.site-nav a,
.button,
.tags li {
  overflow-wrap: anywhere;
}

a {
  color: var(--text);
  text-decoration-line: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
  text-decoration-color: var(--field-border);
  transition: color 0.2s var(--ease), text-decoration-color 0.2s var(--ease);
}

a:hover {
  color: var(--accent);
  text-decoration-color: currentColor;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 4px;
}

main:focus {
  outline: none;
}

::selection {
  background: var(--accent);
  color: var(--on-accent);
}

[hidden] {
  display: none !important;
}

[id] {
  scroll-margin-top: calc(var(--bar-h) + 1.5rem);
}

.visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.wrap {
  width: 100%;
  max-width: var(--wrap);
  margin-inline: auto;
  padding-inline: var(--gutter);
}

/* Inside the two-column layout the columns own the spacing. */
.layout .wrap {
  max-width: none;
  padding-inline: 0;
}

/* ---------- spotlight ---------- */

.spotlight {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(38rem circle at var(--x, 12%) var(--y, 8%), var(--glow), transparent 70%),
    radial-gradient(50rem circle at 100% 100%, var(--glow-static), transparent 65%);
}

.spotlight.is-tracking {
  transition: none;
}

/* ---------- skip link ---------- */

.skip-link {
  position: fixed;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 50;
  padding: 0.6rem 1rem;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 500;
  text-decoration: none;
  transform: translateY(-300%);
}

.skip-link:focus {
  transform: none;
}

.skip-link:hover {
  color: var(--on-accent);
}

/* ---------- layout ---------- */

.layout {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: var(--wrap);
  margin-inline: auto;
  padding-inline: var(--gutter);
  padding-top: var(--bar-h);
}

/* ---------- top bar (mobile) / tool row (desktop) ---------- */

.topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  height: var(--bar-h);
  padding-inline: var(--gutter);
  border-bottom: 1px solid var(--line);
  background: var(--bg);
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.brand {
  color: var(--text);
  font-weight: 500;
  font-size: 0.9375rem;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-tools {
  display: flex;
  align-items: center;
  gap: 0.125rem;
  flex-shrink: 0;
}

.lang-switch ul {
  display: flex;
  list-style: none;
  padding: 0;
}

.lang-switch a {
  display: inline-block;
  min-width: 2.5rem;
  padding: 0.55rem 0.35rem;
  border-radius: 4px;
  color: var(--muted);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-align: center;
  text-decoration: none;
}

.lang-switch a:hover {
  color: var(--accent);
}

.lang-switch a[aria-current="page"] {
  color: var(--accent);
  background: var(--pill-bg);
}

.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--text);
  cursor: pointer;
  transition: color 0.2s var(--ease), background-color 0.2s var(--ease);
}

.icon-button:hover {
  color: var(--accent);
  background: var(--tint);
}

.menu-toggle .icon-close,
.menu-toggle[aria-expanded="true"] .icon-open {
  display: none;
}

.menu-toggle[aria-expanded="true"] .icon-close {
  display: inline;
}

/* ---------- left column content ---------- */

.site-header {
  padding-bottom: 3.5rem;
}

.hero {
  padding-block: 3.5rem 2.5rem;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 1rem;
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.eyebrow::before {
  content: "";
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 2px;
  background: var(--accent);
  transform: rotate(45deg);
  flex-shrink: 0;
}

.hero-name {
  font-size: clamp(2.25rem, 9vw, 3.25rem);
  line-height: 1.08;
  letter-spacing: -0.025em;
}

.hero-lead {
  max-width: 26rem;
  margin-top: 1.25rem;
  font-size: 1.0625rem;
  line-height: 1.6;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 2rem;
  list-style: none;
  padding: 0;
}

/* Section navigation: number, line, label. Visible without JavaScript. */
.site-nav ul {
  list-style: none;
  padding: 0;
}

.site-nav a {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-block: 0.6rem;
  color: var(--muted);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration: none;
}

.nav-num {
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

.nav-line {
  flex-shrink: 0;
  width: 1.75rem;
  height: 1px;
  background: currentColor;
  transition: width 0.3s var(--ease), background-color 0.3s var(--ease);
}

.site-nav a:hover,
.site-nav a:focus-visible,
.site-nav a[aria-current="true"] {
  color: var(--text);
}

.site-nav a:hover .nav-line,
.site-nav a:focus-visible .nav-line,
.site-nav a[aria-current="true"] .nav-line {
  width: 4rem;
  background: var(--accent);
}

.site-nav a[aria-current="true"] .nav-num {
  color: var(--accent);
}

.social-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  margin-top: 2rem;
  list-style: none;
  padding: 0;
}

.social-link {
  display: inline-block;
  padding-block: 0.4rem;
  color: var(--muted);
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
}

.social-link::after,
.entry-link a::after {
  content: "\2197";
  content: "\2197" / "";
  display: inline-block;
  margin-left: 0.3em;
  transition: transform 0.2s var(--ease);
}

.social-link:hover::after {
  transform: translate(2px, -2px);
}

/* Small screens with JavaScript: the section nav becomes a panel under the top bar. */
@media (max-width: 1023.98px) {
  .has-menu .site-nav {
    display: none;
  }

  .has-menu.menu-open .site-nav {
    display: block;
    position: fixed;
    top: var(--bar-h);
    left: 0;
    right: 0;
    z-index: 29;
    max-height: calc(100vh - var(--bar-h));
    overflow-y: auto;
    padding: 0.75rem var(--gutter) 1.25rem;
    border-bottom: 1px solid var(--line);
    background: var(--bg);
  }

  .has-menu.menu-open .site-nav a {
    padding-block: 0.85rem;
    font-size: 0.875rem;
  }

  .social-links {
    margin-top: 1.5rem;
  }
}

/* ---------- buttons ---------- */

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0.65rem 1.25rem;
  border: 1px solid var(--field-border);
  border-radius: var(--radius);
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.3;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.2s var(--ease), color 0.2s var(--ease), border-color 0.2s var(--ease);
}

.button:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.button-primary {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
}

.button-primary:hover {
  background: transparent;
  color: var(--accent);
}

/* ---------- right column: sections ---------- */

.about {
  max-width: 40rem;
  padding-bottom: 3.5rem;
  font-size: 1.0625rem;
}

.row {
  padding-bottom: 4.5rem;
}

.row-inner {
  display: grid;
  gap: 1.75rem;
}

.row-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--text);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.row-label::after {
  content: "";
  flex: 1;
  min-width: 2rem;
  height: 1px;
  background: var(--line);
}

.row-num {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

.row-body {
  max-width: 40rem;
}

.row-body > * + * {
  margin-top: 1.25rem;
}

.row-body .intro {
  font-size: 1.0625rem;
}

.group-title {
  padding-top: 1rem;
  color: var(--text);
  font-size: 1rem;
}

.row-body > .group-title + * {
  margin-top: 0.5rem;
}

/* entries (education, projects) and terms (courses, interests) */

.entries {
  display: grid;
  gap: 0.5rem;
  list-style: none;
  padding: 0;
}

.entry,
.term {
  position: relative;
  border-radius: var(--radius);
  transition: background-color 0.25s var(--ease), box-shadow 0.25s var(--ease);
}

.entry {
  padding-block: 1.25rem;
}

.entry > * + * {
  margin-top: 0.5rem;
}

.entry-title {
  font-size: 1.125rem;
  transition: color 0.2s var(--ease);
}

.entry-meta {
  font-size: 0.875rem;
}

.entry-link {
  margin-top: 0.75rem !important;
}

.entry-link a {
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
  padding: 0;
  margin-top: 0.875rem !important;
}

.tags li {
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  background: var(--pill-bg);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.35;
}

.term-list {
  display: grid;
  gap: 0.25rem;
}

.term {
  padding-block: 0.75rem;
}

.term dt {
  color: var(--text);
  font-weight: 500;
  transition: color 0.2s var(--ease);
}

.term dd {
  margin-top: 0.2rem;
  font-size: 0.9375rem;
}

/* Hover and keyboard focus get the same treatment. */
.entry:focus-within,
.term:focus-within {
  background: var(--tint);
  box-shadow: inset 2px 0 0 var(--accent);
}

@media (hover: hover) {
  .entry:hover,
  .term:hover {
    background: var(--tint);
    box-shadow: inset 2px 0 0 var(--accent);
  }

  .entry:hover .entry-title,
  .term:hover dt {
    color: var(--accent);
  }

  .entry:hover .entry-link a::after {
    transform: translate(3px, -3px);
  }
}

/* plans */

.plan-list {
  display: grid;
  gap: 0.6rem;
  list-style: none;
  padding: 0;
}

.plan-list li {
  position: relative;
  padding-left: 1.5rem;
  color: var(--text);
}

.plan-list li::before {
  content: "";
  position: absolute;
  left: 0.15rem;
  top: 0.62em;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 2px;
  background: var(--accent);
  transform: rotate(45deg);
}

/* ---------- contact ---------- */

.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 2rem;
  list-style: none;
  padding: 0;
}

.contact-links a {
  display: inline-block;
  padding-block: 0.35rem;
  font-size: 1.25rem;
  font-weight: 500;
}

.contact-form > * + * {
  margin-top: 1.25rem;
}

.field label {
  display: block;
  margin-bottom: 0.4rem;
  color: var(--text);
  font-size: 0.875rem;
  font-weight: 500;
}

.field input,
.field textarea {
  display: block;
  width: 100%;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--field-border);
  border-radius: var(--radius);
  background: var(--field-bg);
  color: var(--text);
  font: inherit;
  font-size: 1rem; /* ≥16px prevents zoom on iOS */
  line-height: 1.5;
  transition: border-color 0.2s var(--ease);
}

.field input:hover,
.field textarea:hover {
  border-color: var(--accent);
}

.field textarea {
  min-height: 9rem;
  resize: vertical;
}

.field input:focus-visible,
.field textarea:focus-visible {
  outline-offset: 1px;
}

.field [aria-invalid="true"] {
  border-color: var(--error);
  border-width: 2px;
  padding: calc(0.75rem - 1px) calc(0.85rem - 1px);
}

.field-error {
  margin-top: 0.4rem;
  color: var(--error);
  font-size: 0.875rem;
}

.field-error:empty,
.form-status:empty {
  display: none;
}

.form-note {
  font-size: 0.875rem;
}

.form-status {
  color: var(--text);
  font-weight: 500;
}

.form-status.is-error {
  color: var(--error);
}

/* ---------- footer ---------- */

.site-footer {
  padding-block: 2.5rem 4rem;
  border-top: 1px solid var(--line);
  font-size: 0.875rem;
}

.site-footer .row-inner {
  gap: 0.75rem;
}

.site-footer .row-label {
  font-size: 0.75rem;
}

.site-footer .row-label::after {
  display: none;
}

.site-footer .row-body > * + * {
  margin-top: 0.75rem;
}

/* ---------- chooser and 404 ---------- */

.standalone {
  min-height: 100vh;
  display: flex;
  align-items: center;
  background:
    radial-gradient(40rem circle at 10% 0%, var(--glow), transparent 70%),
    radial-gradient(50rem circle at 100% 100%, var(--glow-static), transparent 65%);
}

.standalone-inner {
  padding-block: 4rem;
}

.standalone-title {
  max-width: 14ch;
  font-size: clamp(2.25rem, 9vw, 3.5rem);
  line-height: 1.08;
  letter-spacing: -0.025em;
}

.standalone-text {
  max-width: 40rem;
  margin-top: 1.5rem;
}

.standalone-text p + p {
  margin-top: 0.75rem;
}

.choices {
  display: grid;
  gap: 0.5rem;
  max-width: 32rem;
  margin-top: 2.5rem;
  list-style: none;
  padding: 0;
}

.choice {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  text-decoration: none;
  transition: background-color 0.2s var(--ease), border-color 0.2s var(--ease);
}

.choice:hover {
  border-color: var(--accent);
  background: var(--tint);
}

.choice-label {
  color: var(--text);
  font-size: 1.25rem;
  font-weight: 500;
}

.choice:hover .choice-label {
  color: var(--accent);
}

.choice-note {
  color: var(--muted);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
}

/* ---------- reveal on scroll (only when main.js enables it) ---------- */

.reveal-ready .reveal {
  opacity: 0;
  transform: translateY(1rem);
  transition: opacity 0.7s var(--ease), transform 0.7s var(--ease);
}

.reveal-ready .reveal.is-visible {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }

  .reveal-ready .reveal {
    opacity: 1;
    transform: none;
  }
}

/* ---------- desktop: two columns ---------- */

@media (min-width: 1024px) {
  :root {
    --gutter: 3rem;
  }

  [id] {
    scroll-margin-top: 5rem;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    grid-template-rows: auto 1fr;
    column-gap: 4rem;
    padding-top: 0;
  }

  .site-header {
    grid-column: 1;
    grid-row: 1 / span 2;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-height: 100vh;
    padding-block: 5.5rem 3rem;
    overflow-y: auto;
  }

  main {
    grid-column: 2;
    grid-row: 1;
    padding-top: 5.5rem;
  }

  .site-footer {
    grid-column: 2;
    grid-row: 2;
  }

  /* Tool row moves to the bottom of the left column. */
  .topbar {
    position: static;
    order: 4;
    height: auto;
    margin-top: auto;
    padding: 1.5rem 0 0;
    border: 0;
    background: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    justify-content: flex-start;
  }

  .brand,
  .menu-toggle,
  .hero-actions {
    display: none !important;
  }

  .header-tools {
    margin-left: -0.35rem;
  }

  .hero {
    padding-block: 0 3rem;
  }

  .site-nav {
    order: 2;
  }

  .social-links {
    order: 3;
  }

  .entry,
  .term {
    margin-inline: -1.25rem;
    padding-inline: 1.25rem;
  }

  .row {
    padding-bottom: 6rem;
  }

  .about {
    padding-bottom: 5rem;
  }

  .standalone-inner {
    padding-block: 6rem;
  }
}

/* Short desktop windows: tighten the left column so nothing is cut off. */
@media (min-width: 1024px) and (max-height: 760px) {
  .site-header {
    padding-block: 3rem 2rem;
  }

  .hero {
    padding-bottom: 2rem;
  }

  .site-nav a {
    padding-block: 0.4rem;
  }
}

/* ---------- print ---------- */

@media print {
  .spotlight,
  .topbar,
  .site-nav,
  .skip-link,
  .contact-form,
  .hero-actions {
    display: none !important;
  }

  .reveal-ready .reveal {
    opacity: 1;
    transform: none;
  }

  body {
    background: #fff;
    color: #000;
  }
}
```

#### (2a) `src/template.mjs`

These diffs are against the version I sent you, before you made the header sticky and moved the nav. `header()` is replaced completely, and the separate `hero()` function goes away: `#home` now lives inside the header.

```diff
@@ helpers, before row()
+// "01", "02", … — decorative, hidden from screen readers.
+const num = (i) => String(i + 1).padStart(2, '0');
+
+// First sentence for the left column, the rest for the top of <main>.
+function splitLead(text) {
+  const m = String(text).match(/^(.+?[.!?])\s+(\S[\s\S]*)$/);
+  return m ? [m[1], m[2]] : [String(text), ''];
+}
+
 function row(id, title, content) {
   return `
   <section id="${id}" class="row" aria-labelledby="${id}-title">
     <div class="wrap row-inner reveal">
-      <h2 id="${id}-title" class="row-label">${esc(title)}</h2>
+      <h2 id="${id}-title" class="row-label"><span class="row-num" aria-hidden="true">${num(SECTIONS.indexOf(id))}</span>${esc(title)}</h2>
```

```diff
@@ function header(t, langs) — replace the whole function; delete function hero(t)
 function header(t, langs) {
-  const nav = SECTIONS.map((id) => `<li><a href="#${id}">${esc(t.nav[id])}</a></li>`).join('\n          ');
+  const nav = SECTIONS.map(
+    (id, i) => `<li><a href="#${id}"><span class="nav-num" aria-hidden="true">${num(i)}</span><span class="nav-line" aria-hidden="true"></span><span class="nav-label">${esc(t.nav[id])}</span></a></li>`,
+  ).join('\n          ');
   const langItems = /* unchanged */;
+  const [intro] = splitLead(t.hero.lead);

   return `<header class="site-header">
-    <div class="wrap header-inner">
+    <div class="topbar">
       <a class="brand" href="#home" aria-label="${esc(t.ui.home_link)}">${esc(t.hero.name)}</a>
       <div class="header-tools">
         … lang-switch, theme toggle, menu toggle — unchanged …
       </div>
-      <nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.nav_label)}">
-        <ul>
-          ${nav}
-        </ul>
-      </nav>
     </div>
-  </header>`;
-}
-
-function hero(t) {
-  return `
-  <section id="home" class="hero" aria-labelledby="home-title">
-    <div class="wrap">
+    <section id="home" class="hero" aria-labelledby="home-title">
       <p class="eyebrow">${esc(t.hero.eyebrow)}</p>
       <h1 id="home-title" class="hero-name">${esc(t.hero.name)}</h1>
-      <p class="hero-lead">${esc(t.hero.lead)}</p>
+      <p class="hero-lead">${esc(intro)}</p>
       <ul class="hero-actions">
         <li><a class="button button-primary" href="#projects">${esc(t.hero.cta_projects)}</a></li>
         <li><a class="button" href="#contact">${esc(t.hero.cta_contact)}</a></li>
       </ul>
-    </div>
-  </section>`;
+    </section>
+    <nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.nav_label)}">
+      <ul>
+          ${nav}
+      </ul>
+    </nav>
+    <ul class="social-links">
+      <li>${extLink(t, t.site.github, t.contact.github, 'social-link')}</li>
+      <li>${extLink(t, t.site.linkedin, t.contact.linkedin, 'social-link')}</li>
+    </ul>
+  </header>`;
 }
```

```diff
@@ function projects(t) — tech stack as pills
           <li class="entry">
             <h3 class="entry-title">${esc(i.t)}</h3>
-            <p class="entry-meta">${esc(i.meta)}</p>
             <p>${esc(i.d)}</p>
+            <ul class="tags">${i.meta.split(/\s*·\s*/).map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>
             <p class="entry-link">${extLink(t, i.url, p.link, '', `<span class="visually-hidden">: ${esc(i.t)}</span>`)}</p>
```

```diff
@@ export function renderPage(t, langs)
 export function renderPage(t, langs) {
+  const [, more] = splitLead(t.hero.lead);
+  const about = more ? `\n  <p class="about reveal">${esc(more)}</p>` : '';
   const body = `<a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
+  <div class="spotlight" aria-hidden="true"></div>
+  <div class="layout">
   ${header(t, langs)}
-  <main id="main" tabindex="-1">${hero(t)}${education(t)}${courses(t)}${projects(t)}${interests(t)}${plans(t)}${contact(t)}
+  <main id="main" tabindex="-1">${about}${education(t)}${courses(t)}${projects(t)}${interests(t)}${plans(t)}${contact(t)}
   </main>
-  ${footer(t)}`;
+  ${footer(t)}
+  </div>`;
```

#### (2b) `src/assets/js/main.js`

```diff
@@ before /* ---------- contact form ---------- */
+  /* ---------- cursor spotlight (desktop pointer only) ---------- */
+
+  function initSpotlight() {
+    var light = document.querySelector('.spotlight');
+    if (!light || !window.matchMedia) return;
+    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
+    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
+    var x = 0;
+    var y = 0;
+    var queued = false;
+    var active = false;
+
+    function paint() {
+      queued = false;
+      // CSSOM custom properties: allowed by CSP style-src 'self'.
+      light.style.setProperty('--x', x + 'px');
+      light.style.setProperty('--y', y + 'px');
+    }
+
+    function onMove(event) {
+      x = event.clientX;
+      y = event.clientY;
+      if (!queued) {
+        queued = true;
+        window.requestAnimationFrame(paint);
+      }
+    }
+
+    function update() {
+      var on = finePointer.matches && !reduceMotion.matches;
+      if (on === active) return;
+      active = on;
+      if (on) {
+        window.addEventListener('pointermove', onMove, { passive: true });
+        light.classList.add('is-tracking');
+      } else {
+        window.removeEventListener('pointermove', onMove);
+        light.classList.remove('is-tracking');
+        light.style.removeProperty('--x');
+        light.style.removeProperty('--y');
+      }
+    }
+
+    update();
+    onMediaChange(finePointer, update);
+    onMediaChange(reduceMotion, update);
+  }
```
```diff
@@ init calls at the bottom
   initTheme();
   initMenu();
-  initHeaderOffset();
   initSections();
   initReveal();
+  initSpotlight();
   initContact();
```
Also delete the whole `function initHeaderOffset() { … }`.

**Tests that may need updating:**
- **Project count:** `#projects` now contains extra `<li>`s (`ul.tags > li`). Count `li.entry`, not every `li`. The `.entry-meta` paragraph is gone from projects (education still has it).
- **Nav link text:** links now contain the number and line spans. If you compare link text, read `.nav-label`.
- **Spotlight in the DOM:** `.spotlight` gets `style="--x…;--y…"` at runtime, so exclude it (along with `<html>`) from any Playwright check for `style` attributes.
- **Mobile menu:** your mobile check should now use `.topbar` instead of the old sticky header. The menu panel opens below it, `position: fixed`, at `top: var(--bar-h)`.
- **Unchanged:** section ids and their order (`home` comes first, inside the header), the `site-nav` id, `aria-current`, the menu and theme attributes, and the form markup.

## Output used
- Accent bar on the left of an entry on hover, a second static glow in the bottom-right corner.
- Warning about the class clash: `.intro` was used both for the header block and for section intros (a real defect, fixed by renaming to `.hero-intro`).
- CSS organisation ideas (tokens per theme, spotlight with CSS variables updated by `requestAnimationFrame`).

## Problems found
- Its version kept "the theme follows the system setting"; the owner wanted dark by default.
- Its left-column intro took the first sentence of `hero.lead` and split it in JS, which breaks on abbreviations — a separate `hero.tagline` key is cleaner.
- Very long response; the full CSS could not be copied reliably from the page, so the redesign was implemented in the repository and only parts were adopted.

## Changes made
- New `site/assets/css/style.css` and the two-column markup in `site/template.mjs`; spotlight in `main.js`; Lora removed; `hero.tagline` and `nav.home` keys added in all three languages.
- Adopted the accent bar, the second glow and the `.intro` rename; dark theme by default documented in FR-10/AC-12.

## Verification sources
- Contrast test for both themes; screenshots in dark and light; browser checks (32/32 at that time); manual check on the deployed site.
