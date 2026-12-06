# Design

## Sitemap and wireframes

Sitemap: [`diagrams/sitemap.mmd`](diagrams/sitemap.mmd) (rendered `diagrams/sitemap.png`). The site has one page per language (`/kk/`, `/ru/`, `/en/`) with identical section anchors; the root `/` shows the English page (or the language chosen earlier); unknown URLs show a localized 404 page.

Wireframes (low fidelity): `diagrams/wireframe-desktop.png`, `diagrams/wireframe-mobile.png` (source `diagrams/wireframe.html`).
`wireframes/wireframe-desktop.png` and `wireframes/wireframe-mobile.png` (source: `wireframes/wireframe.html`).

Iteration 1 wireframes (`diagrams/wireframe-v1-*.png`) show the first, single-column layout. After the owner's review the layout was redesigned (DD-05); the current layout is:

- **Desktop (≥ 1024 px):** two columns. Left (sticky, full height): name, role, one-sentence introduction, section navigation (line + label, the current item's line grows), GitHub/LinkedIn links, language switch and theme button. Right (scrolls): About, Education, Courses, Projects, Interests, Plans, Contact, footer with privacy statement.
- **Mobile (< 1024 px):** one column; a slim fixed top bar with name, language switch, theme button and menu button; the introduction and links follow, then the sections.

## UML diagrams

- Sequence diagram — language switching: [`diagrams/sequence-language-switch.mmd`](diagrams/sequence-language-switch.mmd) (rendered `.png`)
- Component diagram — build and runtime components: [`diagrams/component-diagram.mmd`](diagrams/component-diagram.mmd) (rendered `.png`)

Both are editable Mermaid sources.

## Architecture and page structure

**Style:** static website generated at build time ("static site generation"), deployed as plain files. No server-side code, database or framework.

| Layer | Files | Responsibility |
|---|---|---|
| Content | `site/content/kk.json`, `ru.json`, `en.json` | Every visible string, page title, meta description, form messages. Same keys in every language. |
| Template | `site/template.mjs` | Semantic HTML structure (`header`, `nav`, `main`, `section`, `footer`), generated from content; escapes all text. |
| Build | `scripts/build.mjs` | Validates that all three content files have the same keys and no empty values, renders and checks every page in memory, then writes `src/{kk,ru,en}/index.html`, root `index.html` (English) and `404.html` and copies assets and `.htaccess`. `src/` is exactly what is uploaded to InfinityFree `htdocs`. Node.js only, zero dependencies. |
| Presentation | `site/assets/css/style.css` | Design tokens (CSS custom properties) for light and dark themes, typography, responsive layout. |
| Behaviour | `site/assets/js/theme-init.js`, `main.js`, `root.js` | Theme before first paint; menu, theme toggle, sticky-header offset, background glow that follows the pointer, section-aware language links, form validation, reveal animations; root page redirect for a saved language. Progressive enhancement — the content works without JS. |
| Server config | `site/.htaccess` | HTTPS redirect, security headers, `404.html`, caching, UTF-8 charset. |

### Page structure
`a.skip-link` → `div.spotlight` (decorative background) → `div.layout` containing `header` (top bar with language switch, theme and menu buttons; introduction with the only `h1`; `nav#site-nav`; links) and `div.content` with `main` (sections `#home` "About", `#education`, `#courses`, `#projects`, `#interests`, `#plans`, `#contact`) and `footer` (privacy statement, copyright, source link).

## Navigation
In-page anchor navigation. On desktop the navigation stays visible in the sticky left column and the current section is marked with `aria-current` (longer accent line). On mobile the menu is a disclosure button with `aria-expanded`, closed by Esc or by selecting a link.

## Language switching

1. Each language has its own URL and its own fully rendered HTML with `<html lang="…">`, translated `<title>`, meta description and `hreflang` alternates.
2. The language selector consists of ordinary links (`/kk/`, `/ru/`, `/en/`, marked `data-testid="lang-kk|ru|en"`), so it works without JavaScript.
3. `main.js` tracks the section currently in view and rewrites the language links to `/{lang}/#{section}`, so the visitor stays in the same place after switching (AC-03).
4. The selected language is saved in `localStorage`; the root page (`/`) opens the saved language, otherwise it shows the English page (AC-04). Browser-language detection was rejected (see `05_ai_review.md`, R-02).

## Storage
- No server-side storage and no cookies.
- `localStorage` keys: `theme` (`light`/`dark`) and `lang` (`kk`/`ru`/`en`). Access is wrapped in `try/catch` so the site works when storage is blocked.
- Contact messages are not stored: the validated form builds a `mailto:` link and the visitor's own mail client sends it.

## Design decisions and trade-offs

**DD-01 — Pre-rendered page per language instead of client-side translation.**
*Chosen:* a build script renders three complete HTML files from JSON content.
*Alternative:* one HTML file whose text is replaced by JavaScript at runtime.
*Why:* each language gets a correct `lang` attribute, title and meta description in the HTML itself (NFR-09, AC-05), content is readable with JavaScript disabled (NFR-08), and there is no flash of the wrong language.
*Trade-off:* a build step is needed after every content change and the generated files are duplicated; mitigated by a zero-dependency script (`node scripts/build.mjs`) and by never editing `src/` by hand.

**DD-02 — Plain HTML/CSS/JavaScript without a CSS framework or UI kit.**
*Chosen:* hand-written CSS with design tokens.
*Alternatives:* Bootstrap, Tailwind CSS, or shadcn/ui (React + Tailwind).
*Why:* the site is small, so frameworks would add size and build tooling without benefit (NFR-06); a custom minimal style avoids the generic look of component kits; there are no third-party runtime dependencies to audit or license.
*Trade-off:* more CSS written manually and no ready-made components; responsive and accessible behaviour must be implemented and tested by hand (TC-06, TC-09).

**DD-03 — Contact form that opens the visitor's mail client (`mailto:`) instead of sending e-mail from the server.**
*Why:* InfinityFree's free plan does not allow sending mail from PHP; storing messages on the server would require a database and create personal data to protect.
*Trade-off:* visitors without a configured mail app cannot send the message directly; the LinkedIn link is offered as an alternative.

**DD-04 — Self-hosted font checked for Kazakh glyphs.**
*Why:* many popular web fonts lack ә, ғ, қ, ң, ө, ұ, ү, һ, і (risk R1); external font CDNs would leak visitor IPs (NFR-04). Inter was verified (automated test) to contain all Kazakh letters used in `kk.json`.
*Trade-off:* ≈ 95 KB of font files that the project must keep up to date itself; subset to Latin + Cyrillic to keep them small.

**DD-05 — Redesign after the first version (iteration 2).**
*Chosen:* two-column layout with a sticky introduction, Inter only, dark burgundy theme by default, a soft background glow that follows the pointer.
*Inspiration:* the personal site of Brittany Chiang (brittanychiang.com) — the idea of a sticky left column with an animated section navigation and a cursor spotlight. Nothing was copied: no code, text or images; the colours (burgundy/rose instead of navy/teal), the light theme, the section structure, the entry hover bar, the tags, the language switch and the contact form are our own.
*Alternative:* keep the iteration-1 editorial layout.
*Why:* the owner found the first version generic; the new layout keeps the navigation always visible on desktop (NFR-02).
*Trade-off:* the pointer glow adds a small amount of JavaScript and repaints; it is disabled on touch devices and with `prefers-reduced-motion`, and the colour pairs were re-checked for contrast (automated test).

## Reused components

| Reused component | License | Notes |
|---|---|---|
| Inter typeface | SIL OFL 1.1 | `site/assets/fonts/OFL-Inter.txt`; listed in `LICENSES.md` |

No other third-party code, images or icons are reused. The project's own code is released under the MIT License (`LICENSE`).
